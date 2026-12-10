(function() {
    // Estado Global
    let state = {
        currentImage: null,
        isMoving: false,
        posX: 0,
        posY: 0,
        dirX: 0,
        dirY: 0,
        scale: 1,
        noise: 0
    };

    // Interface
    const panel = document.createElement('div');
    panel.style = "position:fixed;top:10px;right:10px;width:220px;background:#0a192f;color:white;z-index:2147483647;padding:15px;border-radius:12px;font-family:sans-serif;box-shadow:0 0 20px rgba(0,0,0,0.8);border:1px solid #64ffda;display:flex;flex-direction:column;gap:12px;";
    
    // Função de Injeção e Interceptação
    const injectPhoto = (src) => {
        const img = new Image();
        img.src = src;
        img.crossOrigin = "anonymous";
        
        img.onload = () => {
            state.currentImage = img;
            
            // Overlay Visual para o usuário se guiar
            let overlay = document.getElementById('bio-overlay');
            if (!overlay) {
                overlay = document.createElement('img');
                overlay.id = 'bio-overlay';
                overlay.style = "position:fixed;top:0;left:0;width:100%;height:100%;object-fit:cover;z-index:2147483646;pointer-events:none;opacity:0.7;";
                document.body.appendChild(overlay);
            }
            overlay.src = src;
            
            // INTERCEPTAÇÃO DO CANVAS (O "Pulo do Gato")
            // Sobrescrevemos o drawImage para que qualquer tentativa de capturar o vídeo resulte na foto
            const originalDrawImage = CanvasRenderingContext2D.prototype.drawImage;
            CanvasRenderingContext2D.prototype.drawImage = function(source, ...args) {
                if (state.currentImage && (source instanceof HTMLVideoElement || source === 'video')) {
                    // Aplica transformações de posição e escala no desenho do canvas
                    this.save();
                    this.translate(state.posX, state.posY);
                    this.scale(state.scale, state.scale);
                    originalDrawImage.call(this, state.currentImage, ...args);
                    this.restore();
                } else {
                    originalDrawImage.call(this, source, ...args);
                }
            };
            
            alert("Foto injetada com sucesso! O sistema agora 'vê' a imagem.");
        };
    };

    // Botão de Upload
    const btnFoto = document.createElement('button');
    btnFoto.innerText = "📸 Carregar Foto";
    btnFoto.style = "background:#64ffda;color:#0a192f;border:none;padding:10px;border-radius:6px;cursor:pointer;font-weight:bold;transition:0.3s;";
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

    // Controles de Movimento
    const arrowContainer = document.createElement('div');
    arrowContainer.style = "display:grid;grid-template-columns:repeat(3, 1fr);gap:8px;justify-items:center;";
    
    const createArrow = (text, dx, dy) => {
        const btn = document.createElement('button');
        btn.innerText = text;
        btn.style = "width:40px;height:40px;background:#112240;color:#64ffda;border:1px solid #64ffda;border-radius:6px;cursor:pointer;font-size:18px;";
        btn.onmousedown = () => { state.dirX = dx; state.dirY = dy; };
        btn.onmouseup = () => { state.dirX = 0; state.dirY = 0; };
        btn.onmouseleave = () => { state.dirX = 0; state.dirY = 0; };
        return btn;
    };

    arrowContainer.appendChild(document.createElement('div'));
    arrowContainer.appendChild(createArrow('▲', 0, -3));
    arrowContainer.appendChild(document.createElement('div'));
    arrowContainer.appendChild(createArrow('◀', -3, 0));
    arrowContainer.appendChild(createArrow('🎯', 0, 0));
    arrowContainer.appendChild(createArrow('▶', 3, 0));
    arrowContainer.appendChild(document.createElement('div'));
    arrowContainer.appendChild(createArrow('▼', 0, 3));
    arrowContainer.appendChild(document.createElement('div'));

    // Checkbox Movimento Vivo
    const movViva = document.createElement('div');
    movViva.style = "display:flex;align-items:center;justify-content:space-between;font-size:13px;background:#112240;padding:8px;border-radius:6px;";
    movViva.innerHTML = `<span>Movimento Orgânico</span>`;
    const checkMov = document.createElement('input');
    checkMov.type = 'checkbox';
    checkMov.onchange = (e) => { state.isMoving = e.target.checked; };
    movViva.appendChild(checkMov);

    // Controles de Zoom e Filtro
    const createSlider = (label, key, min, max, step) => {
        const div = document.createElement('div');
        div.style = "display:flex;flex-direction:column;gap:4px;font-size:12px;";
        div.innerHTML = `<span>${label}</span>`;
        const input = document.createElement('input');
        input.type = 'range';
        input.min = min;
        input.max = max;
        input.step = step;
        input.value = state[key];
        input.style = "width:100%;cursor:pointer;";
        input.oninput = (e) => { state[key] = parseFloat(e.target.value); };
        div.appendChild(input);
        return div;
    };

    panel.append(btnFoto, arrowContainer, movViva, createSlider('Zoom', 'scale', 0.5, 2.0, 0.01), createSlider('Ruído/Brilho', 'noise', -50, 50, 1));
    document.body.appendChild(panel);

    // Loop de Processamento
    function loop() {
        if (state.currentImage) {
            // Movimento Orgânico (Simula respiração/tremor da mão)
            if (state.isMoving) {
                state.posX += Math.sin(Date.now() / 400) * 0.5;
                state.posY += Math.cos(Date.now() / 600) * 0.5;
            }
            
            // Movimento Manual via Setas
            state.posX += state.dirX;
            state.posY += state.dirY;

            // Atualiza o overlay visual para o usuário
            const overlay = document.getElementById('bio-overlay');
            if (overlay) {
                overlay.style.transform = `translate(${state.posX}px, ${state.posY}px) scale(${state.scale})`;
                overlay.style.filter = `brightness(${100 + state.noise}%) contrast(${100 + state.noise/2}%)`;
            }
        }
        requestAnimationFrame(loop);
    }
    loop();
})();
