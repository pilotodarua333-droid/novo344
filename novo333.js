(function() {
    // Criar container principal
    const panel = document.createElement('div');
    panel.style = "position:fixed;top:10px;right:10px;width:200px;background:#0a192f;color:white;z-index:9999;padding:15px;border-radius:12px;font-family:sans-serif;box-shadow:0 0 15px rgba(0,0,0,0.5);border:1px solid #112240;display:flex;flex-direction:column;gap:10px;";
    
    // Botão Selecionar Foto
    const btnFoto = document.createElement('button');
    btnFoto.innerText = "⊕ Selecionar Foto";
    btnFoto.style = "background:#64ffda;color:#0a192f;border:none;padding:8px;border-radius:5px;cursor:pointer;font-weight:bold;";
    btnFoto.onclick = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = e => console.log("Foto selecionada:", e.target.files[0]);
        input.click();
    };

    // Container de Setas (Substituindo o Joystick)
    const arrowContainer = document.createElement('div');
    arrowContainer.style = "display:grid;grid-template-columns:repeat(3, 1fr);gap:5px;justify-items:center;margin:10px 0;";
    
    const createArrow = (text, dir) => {
        const btn = document.createElement('button');
        btn.innerText = text;
        btn.style = "width:35px;height:35px;background:#112240;color:white;border:1px solid #64ffda;border-radius:4px;cursor:pointer;";
        btn.onclick = () => console.log(`Movendo para: ${dir}`);
        return btn;
    };

    arrowContainer.appendChild(document.createElement('div')); // Espaço vazio
    arrowContainer.appendChild(createArrow('▲', 'Cima'));
    arrowContainer.appendChild(document.createElement('div')); // Espaço vazio
    arrowContainer.appendChild(createArrow('◀', 'Esquerda'));
    arrowContainer.appendChild(createArrow('●', 'Centro'));
    arrowContainer.appendChild(createArrow('▶', 'Direita'));
    arrowContainer.appendChild(document.createElement('div')); // Espaço vazio
    arrowContainer.appendChild(createArrow('▼', 'Baixo'));

    // Controles de Zoom e Ruído
    const createControl = (label, defaultValue) => {
        const div = document.createElement('div');
        div.style = "display:flex;flex-direction:column;gap:5px;font-size:12px;";
        div.innerHTML = `<span>${label}</span>`;
        const row = document.createElement('div');
        row.style = "display:flex;align-items:center;gap:10px;";
        
        const btnMinus = document.createElement('button');
        btnMinus.innerText = "-";
        btnMinus.style = "width:30px;background:#112240;color:white;border:1px solid #64ffda;cursor:pointer;";
        
        const val = document.createElement('span');
        val.innerText = defaultValue;
        val.style = "min-width:20px;text-align:center;";
        
        const btnPlus = document.createElement('button');
        btnPlus.innerText = "+";
        btnPlus.style = "width:30px;background:#112240;color:white;border:1px solid #64ffda;cursor:pointer;";
        
        btnMinus.onclick = () => val.innerText = parseInt(val.innerText) - 1;
        btnPlus.onclick = () => val.innerText = parseInt(val.innerText) + 1;
        
        row.append(btnMinus, val, btnPlus);
        div.appendChild(row);
        return div;
    };

    panel.append(btnFoto, arrowContainer, createControl('Zoom', '1'), createControl('Ruído', '12'));
    document.body.appendChild(panel);
})();