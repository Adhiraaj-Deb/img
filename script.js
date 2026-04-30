// DOM Elements
const elements = {
    supportBanner: document.getElementById('support-banner'),
    supportText: document.getElementById('support-text'),
    iconChecking: document.getElementById('icon-checking'),
    iconSupported: document.getElementById('icon-supported'),
    iconUnsupported: document.getElementById('icon-unsupported'),
    
    uploadZone: document.getElementById('upload-zone'),
    fileInput: document.getElementById('file-input'),
    previewZone: document.getElementById('preview-zone'),
    
    imagePreview: document.getElementById('image-preview'),
    imageLoading: document.getElementById('image-loading'),
    
    metaFilename: document.getElementById('meta-filename'),
    metaType: document.getElementById('meta-type'),
    metaSize: document.getElementById('meta-size'),
    metaDimensions: document.getElementById('meta-dimensions'),
    
    btnCopy: document.getElementById('btn-copy'),
    btnClear: document.getElementById('btn-clear'),
    
    statusMessage: document.getElementById('status-message'),
    liveRegion: document.getElementById('live-region')
};

// State
let currentFile = null;
let currentImageUrl = null;
let imageDimensions = { width: 0, height: 0 };
let isClipboardSupported = false;
let supportsSvg = false;

// Initialization
async function init() {
    await checkClipboardSupport();
    setupEventListeners();
}

// Clipboard Support Detection
async function checkClipboardSupport() {
    // If the inline script already ran, use that result
    if (typeof window.isClipboardSupported !== 'undefined') {
        isClipboardSupported = window.isClipboardSupported;
        
        // We still need to check SVG support if supported
        if (isClipboardSupported && typeof ClipboardItem !== 'undefined' && ClipboardItem.supports) {
            try {
                supportsSvg = ClipboardItem.supports('image/svg+xml');
            } catch (e) {
                supportsSvg = false;
            }
        }
        return;
    }

    try {
        // Fallback check if for some reason inline script didn't run
        if (!navigator.clipboard || !navigator.clipboard.write || typeof ClipboardItem === 'undefined' || !window.isSecureContext) {
            let msg = "Your browser does not support copying images natively.";
            if (!window.isSecureContext) msg = "Clipboard API requires a secure context (HTTPS).";
            setSupportStatus(false, msg);
            return;
        }

        isClipboardSupported = true;
        setSupportStatus(true, "Image clipboard writing is supported.");

        if (ClipboardItem.supports) {
            try {
                supportsSvg = ClipboardItem.supports('image/svg+xml');
            } catch (e) {
                supportsSvg = false;
            }
        }
    } catch (err) {
        setSupportStatus(false, "Unable to verify clipboard support.");
        console.error("Support check error:", err);
    }
}

function setSupportStatus(isSupported, message) {
    elements.supportBanner.className = `support-banner ${isSupported ? 'supported' : 'unsupported'}`;
    elements.supportText.textContent = message;
    
    elements.iconChecking.classList.add('hidden');
    if (isSupported) {
        elements.iconSupported.classList.remove('hidden');
    } else {
        elements.iconUnsupported.classList.remove('hidden');
        // Disable copy button if not supported
        elements.btnCopy.disabled = true;
    }
}

// Event Listeners Setup
function setupEventListeners() {
    // Upload via click
    elements.uploadZone.addEventListener('click', () => {
        elements.fileInput.click();
    });

    elements.uploadZone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            elements.fileInput.click();
        }
    });

    // File input change
    elements.fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    });

    // Drag and drop
    elements.uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        elements.uploadZone.classList.add('drag-active');
    });

    elements.uploadZone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        elements.uploadZone.classList.remove('drag-active');
    });

    elements.uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        elements.uploadZone.classList.remove('drag-active');
        
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFile(e.dataTransfer.files[0]);
        }
    });

    // Buttons
    elements.btnCopy.addEventListener('click', performCopy);
    elements.btnClear.addEventListener('click', clearState);
}

// File Handling
function handleFile(file) {
    // Reset status
    hideStatusMessage();
    
    // Validate file type
    const validTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
        showStatusMessage('error', `Invalid file type: ${file.type || 'unknown'}. Please upload a valid image.`);
        return;
    }

    currentFile = file;
    
    // Update metadata UI
    elements.metaFilename.textContent = file.name;
    elements.metaFilename.title = file.name;
    elements.metaType.textContent = file.type;
    elements.metaSize.textContent = formatBytes(file.size);
    elements.metaDimensions.textContent = 'Loading...';
    
    // Switch UI state
    elements.uploadZone.classList.add('hidden');
    elements.previewZone.classList.remove('hidden');
    elements.imageLoading.classList.remove('hidden');
    elements.btnCopy.disabled = !isClipboardSupported;
    
    // Cleanup previous object URL
    if (currentImageUrl) {
        URL.revokeObjectURL(currentImageUrl);
    }
    
    currentImageUrl = URL.createObjectURL(file);
    
    // Load image to get dimensions and preview
    elements.imagePreview.onload = () => {
        imageDimensions = {
            width: elements.imagePreview.naturalWidth,
            height: elements.imagePreview.naturalHeight
        };
        elements.metaDimensions.textContent = `${imageDimensions.width} × ${imageDimensions.height}`;
        elements.imageLoading.classList.add('hidden');
        announce(`Image ${file.name} loaded and ready to copy.`);
    };
    
    elements.imagePreview.onerror = () => {
        elements.imageLoading.classList.add('hidden');
        showStatusMessage('error', 'Failed to load image preview. The file might be corrupted.');
        elements.btnCopy.disabled = true;
    };
    
    elements.imagePreview.src = currentImageUrl;
}

// Copy Logic
async function performCopy() {
    if (!currentFile || !isClipboardSupported) return;

    elements.btnCopy.disabled = true;
    const originalText = elements.btnCopy.innerHTML;
    elements.btnCopy.innerHTML = '<span class="spinner" style="width:16px;height:16px;border-width:2px;margin-right:8px"></span> Copying...';
    hideStatusMessage();

    try {
        let blobToCopy = null;
        let mimeType = 'image/png'; // We prefer PNG for broad compatibility

        if (currentFile.type === 'image/svg+xml') {
            if (supportsSvg) {
                // Keep as SVG if browser explicitly supports writing SVG
                blobToCopy = currentFile;
                mimeType = 'image/svg+xml';
            } else {
                // Rasterize SVG to PNG
                blobToCopy = await convertToPngBlob(elements.imagePreview);
            }
        } else if (currentFile.type === 'image/png') {
            // Already PNG, no conversion needed
            blobToCopy = currentFile;
        } else {
            // JPG, WEBP, GIF -> normalize to PNG using canvas
            blobToCopy = await convertToPngBlob(elements.imagePreview);
        }

        if (!blobToCopy) {
            throw new Error("Failed to generate image data for clipboard.");
        }

        // Create ClipboardItem
        const item = new ClipboardItem({
            [mimeType]: blobToCopy
        });

        // Perform write
        await navigator.clipboard.write([item]);
        
        showStatusMessage('success', 'Image successfully copied to clipboard!');
        announce('Image copied to clipboard');
        
    } catch (err) {
        console.error("Copy failed:", err);
        let errorMsg = "Failed to copy image.";
        
        if (err.name === 'NotAllowedError') {
            errorMsg = "Clipboard permission denied. Please allow clipboard access.";
        } else if (err.message) {
            errorMsg = `Error: ${err.message}`;
        }
        
        showStatusMessage('error', errorMsg);
        announce(`Copy failed. ${errorMsg}`);
    } finally {
        elements.btnCopy.disabled = false;
        elements.btnCopy.innerHTML = originalText;
    }
}

// Convert image element to PNG Blob
function convertToPngBlob(imgElement) {
    return new Promise((resolve, reject) => {
        try {
            const canvas = document.createElement('canvas');
            canvas.width = imgElement.naturalWidth;
            canvas.height = imgElement.naturalHeight;
            
            const ctx = canvas.getContext('2d');
            ctx.drawImage(imgElement, 0, 0);
            
            canvas.toBlob((blob) => {
                if (blob) {
                    resolve(blob);
                } else {
                    reject(new Error("Canvas toBlob failed"));
                }
            }, 'image/png');
        } catch (e) {
            reject(e);
        }
    });
}

// Utilities
function clearState() {
    currentFile = null;
    imageDimensions = { width: 0, height: 0 };
    
    if (currentImageUrl) {
        URL.revokeObjectURL(currentImageUrl);
        currentImageUrl = null;
    }
    
    elements.fileInput.value = '';
    elements.imagePreview.src = '';
    
    elements.previewZone.classList.add('hidden');
    elements.uploadZone.classList.remove('hidden');
    hideStatusMessage();
    announce('Image cleared. Ready for new upload.');
}

function showStatusMessage(type, message) {
    elements.statusMessage.textContent = message;
    elements.statusMessage.className = `status-message ${type}`;
    elements.statusMessage.classList.remove('hidden');
}

function hideStatusMessage() {
    elements.statusMessage.classList.add('hidden');
    elements.statusMessage.textContent = '';
}

function formatBytes(bytes, decimals = 2) {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

function announce(message) {
    elements.liveRegion.textContent = message;
}

// Start
init();
