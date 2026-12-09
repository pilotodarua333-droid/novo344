(function() {
    // Configurações de estado
    let currentImage = null;
    let isMoving = false;
    let moveX = 0, moveY = 0;
    let moveDir = { x: 0, y: 0 };
    let currentScale = 1;

    // Criar container principal
    const panel = document.createElement('div');
    panel.style = "position:fixed;top:10px;right:10px;width:200px;background:#0a192f;color:white;z-index:99999;padding:15px;border-radius:12px;font-family:sans-serif;box-shadow:0 0 15px rgba(0,0,0,0.5);border:1px solid #112240;display:flex;flex-direction:column;gap:10px;";
    
    // Função para injetar a foto no lugar da câmera
    const injectPhoto = (src) => {
        const video = document.querySelector('video');
        if (!video) {
            alert("Câmera não encontrada na página!");
            return;
        }

        if (currentImage) currentImage.remove();

        const imgOverlay = document.createElement('img');
        imgOverlay.id = "script-photo-overlay";
        imgOverlay.src = src;
        imgOverlay.style = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            z-index: 10;
            pointer-events: none;
            transition: transform 0.1s linear;
        `;
        
        const videoParent = video.parentElement;
        videoParent.style.position = "relative";
        videoParent.style.overflow = "hidden";
        
        video.style.opacity = "0";
        videoParent.appendChild(imgOverlay);
        currentImage = imgOverlay;

        // INTERCEPTOR DE CAPTURA: Engana o canvas do site
        const originalDrawImage = CanvasRenderingContext2D.prototype.drawImage;
        CanvasRenderingContext2D.prototype.drawImage = function(img, ...args) {
            if (img === video) {
                // Se o site tentar desenhar o vídeo, desenhamos a nossa imagem no lugar
                originalDrawImage.call(this, imgOverlay, ...args);
            } else {
                originalDrawImage.call(this, img, ...args);
            }
        };
    };

    // Botão Selecionar Foto
    const btnFoto = document.createElement('button');
    btnFoto.innerText = "⊕ Selecionar Foto";
    btnFoto.style = "background:#64ffda;color:#0a192f;border:none;padding:8px;border-radius:5px;cursor:pointer;font-weight:bold;";
    btnFoto.onclick = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = e => {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onload = (event) => injectPhoto(event.target.result);
            reader.readAsDataURL(file);
        };
        input.click();
    };

    // Container de Setas
    const arrowContainer = document.createElement('div');
    arrowContainer.style = "display:grid;grid-template-columns:repeat(3, 1fr);gap:5px;justify-items:center;margin:10px 0;";
    
    const createArrow = (text, dx, dy) => {
        const btn = document.createElement('button');
        btn.innerText = text;
        btn.style = "width:35px;height:35px;background:#112240;color:white;border:1px solid #64ffda;border-radius:4px;cursor:pointer;";
        btn.onmousedown = () => { moveDir.x = dx; moveDir.y = dy; };
        btn.onmouseup = () => { moveDir.x = 0; moveDir.y = 0; };
        btn.onmouseleave = () => { moveDir.x = 0; moveDir.y = 0; };
        return btn;
    };

    arrowContainer.appendChild(document.createElement('div'));
    arrowContainer.appendChild(createArrow('▲', 0, -2));
    arrowContainer.appendChild(document.createElement('div'));
    arrowContainer.appendChild(createArrow('◀', -2, 0));
    arrowContainer.appendChild(createArrow('●', 0, 0));
    arrowContainer.appendChild(createArrow('▶', 2, 0));
    arrowContainer.appendChild(document.createElement('div'));
    arrowContainer.appendChild(createArrow('▼', 0, 2));

    // Opção Movimentação Viva
    const movVivaContainer = document.createElement('div');
    movVivaContainer.style = "display:flex;align-items:center;justify-content:space-between;font-size:12px;padding:5px 0;";
    movVivaContainer.innerHTML = `<span style="color:white">Mov. Viva</span>`;
    const checkMov = document.createElement('input');
    checkMov.type = 'checkbox';
    checkMov.style = "cursor:pointer;";
    checkMov.onchange = (e) => { isMoving = e.target.checked; };
    movVivaContainer.appendChild(checkMov);

    // Controles de Zoom
    // Controles de Zoom e Ruído
    const createControl = (label, defaultValue, type) => {
        const div = document.createElement('div');
        div.style = "display:flex;flex-direction:column;gap:5px;font-size:12px;";
        div.innerHTML = `<span style="color:white">${label}</span>`;
        const row = document.createElement('div');
        row.style = "display:flex;align-items:center;gap:10px;";
        const btnMinus = document.createElement('button');
        btnMinus.innerText = "-";
        btnMinus.style = "width:30px;background:#112240;color:white;border:1px solid #64ffda;cursor:pointer;";
        const val = document.createElement('span');
        val.innerText = defaultValue;
        val.style = "min-width:20px;text-align:center;color:white;";
        const btnPlus = document.createElement('button');
        btnPlus.innerText = "+";
        btnPlus.style = "width:30px;background:#112240;color:white;border:1px solid #64ffda;cursor:pointer;";
        
        btnMinus.onclick = () => {
            let v = parseFloat(val.innerText) - (type === 'zoom' ? 0.1 : 1);
            val.innerText = v.toFixed(type === 'zoom' ? 1 : 0);
            if (type === 'zoom') currentScale = v;
            if (type === 'noise' && currentImage) {
                currentImage.style.filter = `contrast(${100 + v}%) brightness(${100 + v/2}%)`;
            }
        };
        btnPlus.onclick = () => {
            let v = parseFloat(val.innerText) + (type === 'zoom' ? 0.1 : 1);
            val.innerText = v.toFixed(type === 'zoom' ? 1 : 0);
            if (type === 'zoom') currentScale = v;
            if (type === 'noise' && currentImage) {
                currentImage.style.filter = `contrast(${100 + v}%) brightness(${100 + v/2}%)`;
            }
        };
        row.append(btnMinus, val, btnPlus);
        div.appendChild(row);
        return div;
    };

    panel.append(btnFoto, arrowContainer, movVivaContainer, createControl('Zoom', '1.0', 'zoom'), createControl('Ruído', '0', 'noise'));
    document.body.appendChild(panel);

    // Loop de animação
    function update() {
        if (currentImage) {
            if (isMoving) {
                moveX += Math.sin(Date.now() / 500) * 0.3;
                moveY += Math.cos(Date.now() / 700) * 0.3;
            }
            
            moveX += moveDir.x;
            moveY += moveDir.y;

            currentImage.style.transform = `translate(${moveX}px, ${moveY}px) scale(${currentScale})`;
        }
        requestAnimationFrame(update);
    }
    update();
})();
