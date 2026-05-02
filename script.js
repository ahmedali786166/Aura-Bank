const AuraCore = (function() {
    const _p = "1234";
    let _b = localStorage.getItem('aura_bal') ? parseFloat(localStorage.getItem('aura_bal')) : 5000000.00;
    return {
        verify: (i) => i === _p,
        val: () => _b,
        update: (a, t) => {
            if(t === 'w' && a > _b) return false;
            _b = (t === 'w') ? _b - a : _b + a;
            localStorage.setItem('aura_bal', _b);
            return true;
        }
    };
})();

let buf = "";
let currentType = "";

function tap(n) { if(buf.length < 4) { buf += n; updateDots(); } }
function updateDots() {
    document.querySelectorAll('#pin-dots span').forEach((d, i) => d.classList.toggle('active', i < buf.length));
}
function clearPin() { buf = ""; updateDots(); }

function verify() {
    if(AuraCore.verify(buf)) {
        document.getElementById('login-view').classList.remove('active');
        document.getElementById('dash-view').style.display = 'flex';
        refreshStats();
    } else { 
        showWrongPin(); 
    }
}

function showWrongPin() {
    document.getElementById('wrong-pin-overlay').style.display = 'flex';
    clearPin();
}
function closeWrongPin() {
    document.getElementById('wrong-pin-overlay').style.display = 'none';
}


document.addEventListener('keydown', (e) => {
    if (document.getElementById('login-view').classList.contains('active')) {
        if (e.key >= '0' && e.key <= '9') tap(e.key);
        else if (e.key === 'Enter') verify();
        else if (e.key === 'Backspace') clearPin();
    }
});

function openTx(type) {
    currentType = type;
    const fields = document.getElementById('tx-fields');
    fields.innerHTML = "";
    if(type === 'transfer') {
        fields.innerHTML = `
            <select id="bank-name"><option value="EasyPaisa">EasyPaisa</option><option value="JazzCash">JazzCash</option></select>
            <input type="text" id="acc-num" placeholder="ACCOUNT NUMBER">
            <input type="number" id="tx-amt" placeholder="AMOUNT ($)">
            <input type="password" id="tx-pin" placeholder="PIN">
        `;
    } else {
        fields.innerHTML = `<input type="number" id="tx-amt" placeholder="AMOUNT"><input type="password" id="tx-pin" placeholder="PIN">`;
    }
    document.getElementById('tx-title').innerText = type.toUpperCase();
    document.getElementById('tx-overlay').style.display = 'flex';
}

function closeTx() { document.getElementById('tx-overlay').style.display = 'none'; }

document.getElementById('tx-confirm').onclick = function() {
    const amt = parseFloat(document.getElementById('tx-amt').value);
    const pin = document.getElementById('tx-pin').value;
    
    if(!AuraCore.verify(pin)) { 
        showWrongPin(); 
        return; 
    }
    if(isNaN(amt) || amt <= 0) return;

    const success = AuraCore.update(amt, (currentType === 'withdraw' || currentType === 'transfer') ? 'w' : 'd');
    if(success) {
        refreshStats(); closeTx();
        document.getElementById('success-overlay').style.display = 'flex';
    } else { alert("INSUFFICIENT FUNDS"); }
};

function closeSuccess() { document.getElementById('success-overlay').style.display = 'none'; }
function refreshStats() { document.getElementById('bal-val').innerText = `$${AuraCore.val().toLocaleString()}`; }