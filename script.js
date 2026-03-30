document.addEventListener('DOMContentLoaded', function () {
    var urlInput = document.getElementById('url-input');
    var btnGenerate = document.getElementById('btn-generate');
    var errorMessage = document.getElementById('error-message');

    btnGenerate.addEventListener('click', handleGenerate);

    urlInput.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            handleGenerate();
        }
    });

    urlInput.addEventListener('input', function () {
        hideError();
    });

    function handleGenerate() {
        var text = urlInput.value.trim();
        hideError();

        if (text.length === 0) {
            showError('Por favor, insira um link ou texto antes de gerar.');
            return;
        }

        downloadQRCodePNG(text);
    }

    function downloadQRCodePNG(text) {
        // Feedback visual no botão
        var originalHtml = btnGenerate.innerHTML;
        btnGenerate.textContent = 'Gerando...';
        btnGenerate.style.pointerEvents = 'none';
        btnGenerate.style.opacity = '0.7';

        try {
            // Gerar QR Code usando qrcode-generator (Kazuhiko Arase)
            // typeNumber 0 = auto-detect, ecl 'H' = alta correção de erros
            var qr = qrcode(0, 'H');
            qr.addData(text);
            qr.make();

            // Criar canvas para renderizar em alta qualidade
            var cellSize = 20;  // pixels por célula (quanto maior, maior a resolução)
            var margin = 4;     // margem em número de células
            var moduleCount = qr.getModuleCount();
            var size = moduleCount * cellSize + margin * 2 * cellSize;

            var canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            var ctx = canvas.getContext('2d');

            // Fundo branco
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, size, size);

            // Desenhar módulos do QR Code
            ctx.fillStyle = '#000000';
            for (var row = 0; row < moduleCount; row++) {
                for (var col = 0; col < moduleCount; col++) {
                    if (qr.isDark(row, col)) {
                        ctx.fillRect(
                            (col + margin) * cellSize,
                            (row + margin) * cellSize,
                            cellSize,
                            cellSize
                        );
                    }
                }
            }

            // Converter canvas para PNG Data URL
            var dataUrl = canvas.toDataURL('image/png');

            // Forçar download
            var a = document.createElement('a');
            a.href = dataUrl;
            a.download = 'qrcode.png';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);

            resetButton(originalHtml);

        } catch (error) {
            console.error('Erro ao gerar QR Code:', error);
            showError('Ocorreu um erro ao gerar o QR Code: ' + error.message);
            resetButton(originalHtml);
        }
    }

    function resetButton(html) {
        btnGenerate.innerHTML = html;
        btnGenerate.style.pointerEvents = 'auto';
        btnGenerate.style.opacity = '1';
    }

    function showError(msg) {
        errorMessage.textContent = msg;
        errorMessage.classList.add('visible');
    }

    function hideError() {
        errorMessage.textContent = '';
        errorMessage.classList.remove('visible');
    }
});
