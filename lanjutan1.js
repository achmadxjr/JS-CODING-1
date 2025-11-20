function Pemain(nama, maxHp, energiAwal) {
    let pemain = {};
    
    pemain.nama = nama;
    pemain.maxHp = maxHp;
    pemain.hp = maxHp;
    pemain.energi = energiAwal;
    pemain.maxEnergi = energiAwal;

    pemain.serang = function(musuh) {
        let damage = Math.floor(Math.random() * 10) + 5; // 5–14 DMG
        musuh.terimaDamage(damage);
        return { tipe: 'serang', dmg: damage };
    };

    pemain.skill = function(musuh) {
        if (this.energi < 5) {
            return { tipe: 'gagal', msg: 'Energi tidak cukup!' };
        }
        this.energi -= 5;
        let damage = Math.floor(Math.random() * 15) + 15; // 15–29 DMG
        musuh.terimaDamage(damage);
        return { tipe: 'skill', dmg: damage };
    };

    pemain.makan = function() {
        let pulihEnergi = 4;
        let pulihHp = 10;
        
        this.energi += pulihEnergi;
        this.hp += pulihHp;

        if(this.energi > this.maxEnergi) this.energi = this.maxEnergi;
        if(this.hp > this.maxHp) this.hp = this.maxHp;

        return { tipe: 'makan', pulihE: pulihEnergi, pulihH: pulihHp };
    };

    pemain.terimaDamage = function(damage) {
        this.hp -= damage;
        if (this.hp < 0) this.hp = 0;
    };

    return pemain;
}


// =======================
// INISIALISASI PEMAIN
// =======================
let p1 = Pemain('ACHMAD', 100, 10);
let p2 = Pemain('FAHRUL', 100, 10);

let giliran = 1; // 1 = P1, 2 = P2
let gameSelesai = false;

updateUI();
tulisLog("Sistem Online. MODE: Player vs Player");


// =======================
// SISTEM AKSI
// =======================
function aksiPemain(aksi, pemainKe) {
    if (gameSelesai) return;
    if (pemainKe !== giliran) return; // Anti curang 🤣

    let hasil;
    let pelaku = pemainKe === 1 ? p1 : p2;
    let target = pemainKe === 1 ? p2 : p1;

    if (aksi === 'serang') {
        hasil = pelaku.serang(target);
        tulisLog(`⚔️ ${pelaku.nama} menyerang ${target.nama} sebesar ${hasil.dmg} DMG!`);
        efekVisual(pemainKe === 1 ? "card-p2" : "card-p1", "shake");

    } else if (aksi === 'skill') {
        hasil = pelaku.skill(target);
        if (hasil.tipe === 'gagal') {
            alert(hasil.msg);
            return;
        }
        tulisLog(`🔥 ${pelaku.nama} menggunakan SKILL! ${hasil.dmg} DMG!`);
        efekVisual(pemainKe === 1 ? "card-p2" : "card-p1", "shake");

    } else if (aksi === 'makan') {
        hasil = pelaku.makan();
        tulisLog(`🍔 ${pelaku.nama} makan. HP +${hasil.pulihH}, Energi +${hasil.pulihE}.`);
        efekVisual(pemainKe === 1 ? "card-p1" : "card-p2", "shake");
    }

    updateUI();
    cekKemenangan();

    // NEXT TURN
    if (!gameSelesai) {
        giliran = giliran === 1 ? 2 : 1;
        updateStatus(`Giliran: Player ${giliran}`);
        updateUI();
    }
}


// =======================
// CEK MENANG / KALAH
// =======================
function cekKemenangan() {
    if (p2.hp <= 0) {
        gameSelesai = true;
        tulisLog(`🏆 MENANG! ${p2.nama} telah dikalahkan!`);
        updateStatus("PLAYER 1 MENANG!");
    } 
    else if (p1.hp <= 0) {
        gameSelesai = true;
        tulisLog(`💀 ${p1.nama} tumbang...`);
        updateStatus("PLAYER 2 MENANG!");
    }
}


// =======================
// UPDATE UI
// =======================
function updateUI() {
    // P1
    document.getElementById('name-p1').innerText = p1.nama;
    document.getElementById('hp-text-p1').innerText = `${p1.hp}/${p1.maxHp}`;
    document.getElementById('en-text-p1').innerText = `${p1.energi}/${p1.maxEnergi}`;
    document.getElementById('bar-hp-p1').style.width = (p1.hp / p1.maxHp * 100) + '%';
    document.getElementById('bar-en-p1').style.width = (p1.energi / p1.maxEnergi * 100) + '%';

    // P2
    document.getElementById('name-p2').innerText = p2.nama;
    document.getElementById('hp-text-p2').innerText = `${p2.hp}/${p2.maxHp}`;
    document.getElementById('en-text-p2').innerText = `${p2.energi}/${p2.maxEnergi}`;
    document.getElementById('bar-hp-p2').style.width = (p2.hp / p2.maxHp * 100) + '%';
    document.getElementById('bar-en-p2').style.width = (p2.energi / p2.maxEnergi * 100) + '%';

    // Highlight giliran
    if (giliran === 1) {
        enableControls("controls-p1");
        disableControls("controls-p2");

        document.getElementById("card-p1").classList.add("active");
        document.getElementById("card-p2").classList.remove("active");
    } else {
        enableControls("controls-p2");
        disableControls("controls-p1");

        document.getElementById("card-p2").classList.add("active");
        document.getElementById("card-p1").classList.remove("active");
    }
}


// =======================
// LOG PERTEMPURAN
// =======================
function tulisLog(pesan) {
    let logBox = document.getElementById('battle-log');
    let newEntry = document.createElement('div');
    newEntry.className = 'log-entry';
    newEntry.innerHTML = `> ${pesan}`;
    logBox.prepend(newEntry);
}

function updateStatus(msg) {
    document.getElementById('game-status').innerText = msg;
}


// =======================
// EFEK ANIMASI
// =======================
function efekVisual(elementId, animationClass) {
    let el = document.getElementById(elementId);
    el.classList.remove(animationClass);
    void el.offsetWidth; 
    el.classList.add(animationClass);
}


// =======================
// DISABLE / ENABLE TOMBOL
// =======================
function disableControls(id) {
    let btns = document.querySelectorAll(`#${id} button`);
    btns.forEach(btn => {
        btn.disabled = true;
        btn.style.opacity = "0.5";
        btn.style.cursor = "not-allowed";
    });
}

function enableControls(id) {
    if (gameSelesai) return;
    let btns = document.querySelectorAll(`#${id} button`);
    btns.forEach(btn => {
        btn.disabled = false;
        btn.style.opacity = "1";
        btn.style.cursor = "pointer";
    });
}
