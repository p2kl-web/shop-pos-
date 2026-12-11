<?php define('AUTH_PUBLIC', true); require_once __DIR__ . '/php/db.php'; require_login_page($mysqli); ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <script src="js/auth.js"></script>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="css/all.css">
    <link rel="stylesheet" href="css/product.css">
    <link rel="icon" type="image/png" href="image/saleIcon.png">
    <title>ร้านยิ่งเจริญวัสดุภัณฑ์</title>
</head>
<body>
    <main class="main" style="width: 67%;left: 10px;transform: translate(0,-50%);">
        <div class="backdrop"></div>
        <div id="edit" style="display:none"><?php if(!empty($_POST["id"])){echo $_POST["id"];}?></div>
        <header><?php if(!empty($_POST["id"])){echo "<h2 style='text-align:start;margin:10px;'>การขายหมายเลข ".$_POST["id"]." ณ เวลา".$_POST["time"]."</h2>";}else{echo "<h1>สินค้า</h1>";}?><div data-include="html/src.html"></div></header>
        <div class="subbox">
            <button class="catbutton" id="clear" style="background-color: rgb(188, 1, 1);color: #FFF2F2;"><p>เคลียร์</p></button>
            <button class="catbutton" onclick="document.querySelector(`.catpop`).style.display = ''" id="catall" style="background-color: rgb(1, 17, 188);color: #FFF2F2;"><p>ดูทั้งหมด</p></button>
        </div>
        <div class="gbox">
        </div>
        <footer style="font-size: 10pt;padding:3px;text-align: center;">Copyright © 2025-2030 Pongpob</footer>
    </main>
    <main style="overflow: auto;background-color: #FFF2F2;position: fixed;width: 30%;right: 10px;transform: translate(0,-50%);top: 50%;height: 97%;padding: 0 30px; padding-bottom: 30px;border-radius: 20px;
    filter: brightness(98%);">
        
        <header style="margin-bottom: 0;"><h1 style="text-align: center;margin: 0;">ตระกร้า</h1></header>
        <section class="listbox" style="overflow-y: auto;padding: 10px 15px;height: 300px;background-color: white;border: 1px solid black;border-radius: 10px;">
        </section>
        <div style="display: grid;grid-template-columns: 1fr 4fr 1fr;"><h2>รวม</h2><h2 id="total">0</h2><h2>บาท</h2></div>
        <div style="display: grid;grid-template-columns: 3fr 2fr 1fr;"><h2 style="text-align: start;">ขายราคา</h2>
            <input id="real-sale" type="number" style="background-color: transparent;border: none;padding: 0 20px; width: 150px;font-size: 25pt;font-weight: 600;color: red;" value="0">
            <h2>บาท</h2></div>
        <?php if(empty($_POST["id"])){?>
        <div style="display: grid;grid-template-columns: 3fr 2fr 1fr;"><h2 style="text-align: start;">รับเงิน</h2>
            <input id="cash-sale" type="number" style="background-color: transparent;border: none;padding: 0 20px; width: 150px;font-size: 25pt;font-weight: 600;color: red;" value="0">
            <h2>บาท</h2>
        </div>
        <div style="display: grid;grid-template-columns: 1fr 4fr 1fr;"><h2>ทอน</h2><h2 id="charge">0</h2><h2>บาท</h2></div>
        <?php }?>

        <div style="display: flex;margin-top: 10px;">
            <div id="cash"  style="flex: 1;display: inline-flex;gap:20px"><div data-include="html/checkbox.html"></div><h2 style="font-size: 20pt;">สด</h2></div>
            <div id="transport" onclick="" style="flex: 1;display: inline-flex;gap:20px" ><div data-include="html/checkbox.html"></div><h2 style="font-size: 20pt;">ส่ง</h2></div>
        </div>
        <div id="bill" style="margin-bottom: 10px;display: inline-flex;gap:20px"><div data-include="html/checkbox.html"></div><h2 style="font-size: 20pt;">ใบเสร็จ</h2></div>
        <div id="accept" style="margin-bottom: 10px;display: inline-flex;gap:20px"><div data-include="html/checkbox.html"></div><h2 style="font-size: 20pt;">ชำระเรียบร้อย</h2></div>

        <select id="payment" style="margin-bottom: 20px;">
            

        </select>
        <button class="submit" style="margin-bottom: 10px;"><?php if(empty($_POST["id"])){echo "ขาย";}else{echo "บันทึก";}?></button>
        <button class="cancel" <?php if(empty($_POST["id"])){echo 'onclick="window.location.reload()"> ยกเลิก';}else{echo "id='deleteall'>ลบ";}?></button>
    </main>
    
    <button class="nav">
        <div></div>
        <div></div>
        <div></div>
    </button>
    <div data-include="html/nav.html"></div>
    <div data-include="html/allcatpop.html"></div>
    <script src="js/all.js"></script>
    <?php if(empty($_POST["id"]))echo '<script src="js/saler.js" ></script>';else echo '<script src="js/editsaler.js" ></script>'?>


</body>
</html>
