<?php
// สรุปยอดขายสำหรับหน้า dashboard.html
// GET start=YYYY-MM-DD & end=YYYY-MM-DD (end ไม่รวมวันนั้น) | all=1 = ทั้งหมด
// ประมวลผลฝั่ง server แล้วส่งเฉพาะผลสรุป (ไม่ส่งบิลทั้งหมดไปที่ browser)
//
// กติกา:
// - ยอดขาย = money ของบิล accept=1, ค้างชำระ = accept=0, ไม่นับ accept=2 (ถูกคัดลอกเป็นบิลใหม่ accept=1 แล้ว)
// - ยอดต่อสินค้า = price*count * (money / ผลรวม price*count ของบิล)  (เฉลี่ยส่วนลดตามสัดส่วน)
// - สินค้าหลายหมวด นับเต็มทุกหมวด
// - หมวด: ใช้หมวดปัจจุบันของสินค้า ถ้าสินค้าถูกลบแล้วใช้ cat ที่บันทึกในบิล
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

define('DB_JSON_ERROR', true);
require_once __DIR__ . '/db.php';

function fail(string $msg, int $code = 400): void {
    http_response_code($code);
    echo json_encode(['status' => 'error', 'message' => $msg], JSON_UNESCAPED_UNICODE);
    exit();
}

function valid_date(?string $s): bool {
    if (!is_string($s) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $s)) return false;
    [$y, $m, $d] = array_map('intval', explode('-', $s));
    return checkdate($m, $d, $y);
}

function r2($v): float { return round((float)$v, 2); }

try {
    // ---------- ช่วงเวลา ----------
    $all = !empty($_GET['all']);
    if ($all) {
        $row = $mysqli->query("SELECT MIN(`time`) AS mn, MAX(`time`) AS mx FROM `history`")->fetch_assoc();
        $start = $row['mn'] ? date('Y-m-d', strtotime($row['mn'])) : date('Y-m-d');
        $end   = $row['mx'] ? date('Y-m-d', strtotime($row['mx'] . ' +1 day')) : date('Y-m-d', strtotime('+1 day'));
    } else {
        $start = $_GET['start'] ?? date('Y-m-01');
        $end   = $_GET['end']   ?? date('Y-m-d', strtotime(date('Y-m-01') . ' +1 month'));
        if (!valid_date($start) || !valid_date($end)) fail('รูปแบบวันที่ไม่ถูกต้อง');
    }
    if ($end <= $start) fail('วันสิ้นสุดต้องอยู่หลังวันเริ่มต้น');

    $startDt = new DateTime($start);
    $endDt   = new DateTime($end);
    $days    = (int)$startDt->diff($endDt)->days;
    $prevStart = (clone $startDt)->modify("-{$days} days")->format('Y-m-d');
    $s = $start . ' 00:00:00';
    $e = $end . ' 00:00:00';
    $ps = $prevStart . ' 00:00:00';

    // ---------- KPI ----------
    $kpiFor = function (string $from, string $to) use ($mysqli): array {
        $st = $mysqli->prepare("
            SELECT
              COALESCE(SUM(CASE WHEN `accept`=1 THEN `money` END),0) AS revenue,
              COALESCE(SUM(CASE WHEN `accept`=0 THEN `money` END),0) AS outstanding,
              SUM(`accept`=1) AS bills,
              SUM(`accept`=0) AS unpaidBills
            FROM `history` WHERE `time` >= ? AND `time` < ?");
        $st->bind_param('ss', $from, $to);
        $st->execute();
        $r = $st->get_result()->fetch_assoc();
        $st->close();
        $bills = (int)$r['bills'];
        return [
            'revenue'     => r2($r['revenue']),
            'outstanding' => r2($r['outstanding']),
            'bills'       => $bills,
            'unpaidBills' => (int)$r['unpaidBills'],
            'avgBill'     => $bills ? r2($r['revenue'] / $bills) : 0,
        ];
    };
    $kpi  = $kpiFor($s, $e);
    $prev = $all ? null : $kpiFor($ps, $s);

    // ---------- แนวโน้ม ----------
    $byMonth = $days > 62;
    $fmt = $byMonth ? '%Y-%m' : '%Y-%m-%d';
    $st = $mysqli->prepare("
        SELECT DATE_FORMAT(`time`, '$fmt') AS k, SUM(`money`) AS revenue, COUNT(*) AS bills
        FROM `history` WHERE `accept`=1 AND `time` >= ? AND `time` < ?
        GROUP BY k ORDER BY k");
    $st->bind_param('ss', $s, $e);
    $st->execute();
    $res = $st->get_result();
    $trendMap = [];
    while ($r = $res->fetch_assoc()) $trendMap[$r['k']] = $r;
    $st->close();
    // เติมช่วงที่ไม่มียอดให้เป็น 0 เพื่อให้กราฟต่อเนื่อง
    $trend = [];
    $cur = clone $startDt;
    if ($byMonth) $cur->modify('first day of this month');
    while ($cur < $endDt) {
        $k = $cur->format($byMonth ? 'Y-m' : 'Y-m-d');
        $trend[] = [
            'key'     => $k,
            'revenue' => r2($trendMap[$k]['revenue'] ?? 0),
            'bills'   => (int)($trendMap[$k]['bills'] ?? 0),
        ];
        $cur->modify($byMonth ? '+1 month' : '+1 day');
    }

    // ---------- ช่องทางชำระ / สด-ส่ง / ช่วงเวลา ----------
    $paymentNames = [];
    $res = $mysqli->query("SELECT `id`, `name` FROM `payment`");
    while ($r = $res->fetch_assoc()) $paymentNames[(int)$r['id']] = $r['name'];

    $groupBy = function (string $expr) use ($mysqli, $s, $e): array {
        $st = $mysqli->prepare("
            SELECT $expr AS k, SUM(`money`) AS revenue, COUNT(*) AS bills
            FROM `history` WHERE `accept`=1 AND `time` >= ? AND `time` < ?
            GROUP BY k ORDER BY revenue DESC");
        $st->bind_param('ss', $s, $e);
        $st->execute();
        $out = $st->get_result()->fetch_all(MYSQLI_ASSOC);
        $st->close();
        return $out;
    };

    $payment = [];
    foreach ($groupBy('`payment`') as $r) {
        $payment[] = [
            'name'    => $paymentNames[(int)$r['k']] ?? ('ช่องทาง #' . $r['k']),
            'revenue' => r2($r['revenue']),
            'bills'   => (int)$r['bills'],
        ];
    }
    $channel = [];
    foreach ($groupBy('`cash`') as $r) {
        $channel[] = [
            'name'    => ((int)$r['k']) ? 'ขายหน้าร้าน (สด)' : 'จัดส่ง',
            'revenue' => r2($r['revenue']),
            'bills'   => (int)$r['bills'],
        ];
    }
    $hours = array_fill(0, 24, ['revenue' => 0, 'bills' => 0]);
    foreach ($groupBy('HOUR(`time`)') as $r) {
        $hours[(int)$r['k']] = ['revenue' => r2($r['revenue']), 'bills' => (int)$r['bills']];
    }

    // ---------- หมวดหมู่ / สินค้า (ต้อง parse detail) ----------
    $catNames = [];
    $res = $mysqli->query("SELECT `id`, `name` FROM `catagory`");
    while ($r = $res->fetch_assoc()) $catNames[(int)$r['id']] = $r['name'];

    $products = [];
    $res = $mysqli->query("SELECT `id`, `name`, `unit`, `catagory` FROM `product`");
    while ($r = $res->fetch_assoc()) {
        $raw = trim((string)$r['catagory']);
        if (strlen($raw) >= 2 && $raw[0] === '"' && substr($raw, -1) === '"') $raw = substr($raw, 1, -1);
        $cats = json_decode($raw, true);
        $products[(string)$r['id']] = [
            'name' => $r['name'],
            'unit' => trim((string)$r['unit']),
            'cats' => is_array($cats) ? array_map('intval', $cats) : [],
        ];
    }

    $cats = [];        // catKey => {...}
    $allProducts = []; // pid => {...}
    $itemsSold = 0;

    $st = $mysqli->prepare("SELECT `money`, `detail` FROM `history` WHERE `accept`=1 AND `time` >= ? AND `time` < ?");
    $st->bind_param('ss', $s, $e);
    $st->execute();
    $st->bind_result($money, $detailJson);   // อ่านทีละแถว ไม่โหลดทั้งหมดเข้าหน่วยความจำ
    while ($st->fetch()) {
        $detail = json_decode((string)$detailJson, true);
        if (!is_array($detail) || !$detail) continue;

        $gross = 0.0;
        foreach ($detail as $d) $gross += (float)($d['price'] ?? 0) * (float)($d['count'] ?? 0);
        $factor = $gross > 0 ? ((float)$money / $gross) : 0.0;

        $billCats = [];
        foreach ($detail as $d) {
            $pid   = (string)($d['id'] ?? '');
            $qty   = (float)($d['count'] ?? 0);
            $value = (float)($d['price'] ?? 0) * $qty * $factor;
            $p     = $products[$pid] ?? null;

            $pname = $p['name'] ?? (string)($d['name'] ?? 'ไม่ทราบชื่อสินค้า');
            $punit = $p['unit'] ?? trim((string)($d['unit'] ?? ''));
            $pkey  = $pid !== '' ? $pid : ('n:' . $pname . '|' . $punit);
            $pcats = $p ? $p['cats'] : (is_array($d['cat'] ?? null) ? array_map('intval', $d['cat']) : []);
            if (!$pcats) $pcats = [0]; // 0 = ไม่มีหมวดหมู่
            $pcats = array_unique($pcats);

            $itemsSold += $qty;

            if (!isset($allProducts[$pkey])) {
                $allProducts[$pkey] = ['id' => $pkey, 'name' => $pname, 'unit' => $punit, 'revenue' => 0.0, 'qty' => 0.0, 'bills' => 0];
            }
            $allProducts[$pkey]['revenue'] += $value;
            $allProducts[$pkey]['qty']     += $qty;
            $allProducts[$pkey]['bills']   += 1;

            foreach ($pcats as $c) {
                if (!isset($cats[$c])) {
                    $cname = $c === 0 ? 'ไม่มีหมวดหมู่' : ($catNames[$c] ?? 'หมวดที่ถูกลบ #' . $c);
                    $cats[$c] = ['id' => $c, 'name' => $cname, 'revenue' => 0.0, 'qty' => 0.0, 'bills' => 0, 'products' => []];
                }
                $cats[$c]['revenue'] += $value;
                $cats[$c]['qty']     += $qty;
                $billCats[$c] = true;

                if (!isset($cats[$c]['products'][$pkey])) {
                    $cats[$c]['products'][$pkey] = ['id' => $pkey, 'name' => $pname, 'unit' => $punit, 'revenue' => 0.0, 'qty' => 0.0, 'bills' => 0];
                }
                $cats[$c]['products'][$pkey]['revenue'] += $value;
                $cats[$c]['products'][$pkey]['qty']     += $qty;
                $cats[$c]['products'][$pkey]['bills']   += 1;
            }
        }
        foreach ($billCats as $c => $_) $cats[$c]['bills']++;
    }
    $st->close();

    $byRevenue = fn($a, $b) => $b['revenue'] <=> $a['revenue'];
    $clean = function (array $p): array {
        $p['revenue'] = r2($p['revenue']);
        $p['qty'] = r2($p['qty']);
        return $p;
    };

    $categories = [];
    foreach ($cats as $c) {
        $prods = array_map($clean, array_values($c['products']));
        usort($prods, $byRevenue);
        $c['products'] = $prods;
        $categories[] = $clean($c);
    }
    usort($categories, $byRevenue);

    $top = array_map($clean, array_values($allProducts));
    usort($top, $byRevenue);
    $top = array_slice($top, 0, 10);

    $kpi['itemsSold'] = r2($itemsSold);

    echo json_encode([
        'status'      => 'ok',
        'range'       => ['start' => $start, 'end' => $end, 'days' => $days, 'all' => $all, 'trendUnit' => $byMonth ? 'month' : 'day'],
        'kpi'         => $kpi,
        'prev'        => $prev,
        'trend'       => $trend,
        'payment'     => $payment,
        'channel'     => $channel,
        'hours'       => $hours,
        'categories'  => $categories,
        'topProducts' => $top,
    ], JSON_UNESCAPED_UNICODE);
} catch (Throwable $ex) {
    db_fail($ex);
}

$mysqli->close();
