/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useRef, useState, useEffect, useCallback, forwardRef, useImperativeHandle } from "react";
import { useDropzone } from "react-dropzone";
import ComponentCard from "../../common/ComponentCard";

// Utility function for throttling
const throttle = (func: (...args: any[]) => void, limit: number) => {
  let inThrottle: boolean;
  return function (this: any, ...args: any[]) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  }
}

export interface TextElement {
  id: string;
  type: 'text';
  content: string;
  x: number;
  y: number;
  fontSize: number;
  fontFamily: string;
  color: string;
  isBold: boolean;
  isItalic: boolean;
}

export interface CanvasData {
  elements: TextElement[];
  imageSrc: string | null;
  canvasWidth: number;
  canvasHeight: number;
  mappingSchema?: MappingSchema; // ✅ TAMBAHKAN INI
}


// Daftar template teks default
const DEFAULT_TEXT_OPTIONS = [
  { value: "nama_lengkap", label: "Nama Lengkap" },
  { value: "judul_event", label: "Judul Event" },
  { value: "tanggal_event", label: "Tanggal Event" },
  { value: "penyelenggara", label: "Penyelenggara" },
  { value: "kode_qr", label: "Kode Qr" },
];

interface DropzoneSertifComponentProps {
  onDataChange?: (data: CanvasData) => void;
  initialData?: CanvasData;
  onFileUpload?: (file: File) => void; // ✅ TAMBAHKAN INI
}

export interface MappingSchema {
  elements: Array<{
    id: string;
    type: 'text';
    field: string; // nama_lengkap, judul_event, dll
    x: number;
    y: number;
    fontSize: number;
    fontFamily: string;
    color: string;
    isBold: boolean;
    isItalic: boolean;
  }>;
  canvasWidth: number;
  canvasHeight: number;
}



// Update interface DropzoneSertifRef
export interface DropzoneSertifRef {
  exportJSON: () => CanvasData;
  exportImage: () => string;
  getCanvasData: () => CanvasData;
  getMappingSchema: () => MappingSchema; // ✅ TAMBAHKAN INI
}



const DropzoneSertifComponent = forwardRef<DropzoneSertifRef, DropzoneSertifComponentProps>(({
  onDataChange,
  initialData,
  onFileUpload
}, ref) => {
  const [imageSrc, setImageSrc] = useState<string | null>(initialData?.imageSrc || null);
  const [canvasData, setCanvasData] = useState<CanvasData>(
    initialData || {
      elements: [],
      imageSrc: null,
      canvasWidth: 800,
      canvasHeight: 600
    }
  );
  const [selectedElement, setSelectedElement] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isResizing, setIsResizing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const [imageObj, setImageObj] = useState<HTMLImageElement | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<string>("nama_lengkap");
  const [customText, setCustomText] = useState<string>("");

  const convertToMappingSchema = useCallback((): MappingSchema => {
    const mappingElements = canvasData.elements.map(el => {
      // Tentukan field berdasarkan konten atau template
      let field = "custom_text";

      // Cek apakah elemen sesuai dengan template default
      const templateMatch = DEFAULT_TEXT_OPTIONS.find(opt =>
        el.content.includes(opt.label) || el.content === `[${opt.label}]`
      );

      if (templateMatch) {
        field = templateMatch.value;
      } else if (selectedTemplate === "custom" && customText) {
        field = "custom_text";
      }

      return {
        id: el.id,
        type: 'text' as const,
        field,
        x: el.x / canvasData.canvasWidth, // Relative coordinates
        y: el.y / canvasData.canvasHeight,
        fontSize: el.fontSize / canvasData.canvasHeight, // Relative size
        fontFamily: el.fontFamily,
        color: el.color,
        isBold: el.isBold,
        isItalic: el.isItalic
      };
    });

    return {
      elements: mappingElements,
      canvasWidth: canvasData.canvasWidth,
      canvasHeight: canvasData.canvasHeight
    };
  }, [canvasData, selectedTemplate, customText]);

  // Expose methods to parent via ref
  useImperativeHandle(ref, () => ({
    exportJSON: () => {
      const mappingSchema = convertToMappingSchema();

      return {
        ...canvasData,
        mappingSchema, // ✅ INCLUDE MAPPING SCHEMA
        // Tetap simpan elements asli untuk editing
        elements: canvasData.elements.map(el => ({
          ...el,
          x: el.x / canvasData.canvasWidth,
          y: el.y / canvasData.canvasHeight,
          fontSize: el.fontSize / canvasData.canvasHeight
        }))
      };
    },
    exportImage: () => {
      const canvas = canvasRef.current;
      if (!canvas) return "";
      return canvas.toDataURL('image/png');
    },
    getCanvasData: () => canvasData,
    getMappingSchema: () => convertToMappingSchema() // ✅ METHOD BARU
  }));


  useEffect(() => {
    if (!imageSrc) return;
    const img = new Image();
    img.crossOrigin = "anonymous"; // Handle CORS if needed
    img.src = imageSrc;
    img.onload = () => setImageObj(img);
  }, [imageSrc]);

  // Notify parent of data changes
  useEffect(() => {
    if (onDataChange) {
      const mappingSchema = convertToMappingSchema();
      onDataChange({
        ...canvasData,
        mappingSchema
      });
    }
  }, [canvasData, onDataChange, convertToMappingSchema]);

  // Smoothly draw on canvas using requestAnimationFrame
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw uploaded image
    if (imageObj) {
      // Maintain aspect ratio
      const aspectRatio = imageObj.width / imageObj.height;
      let drawWidth = canvas.width;
      let drawHeight = canvas.height;

      if (aspectRatio > 1) {
        drawHeight = drawWidth / aspectRatio;
      } else {
        drawWidth = drawHeight * aspectRatio;
      }

      // Center the image
      const xOffset = (canvas.width - drawWidth) / 2;
      const yOffset = (canvas.height - drawHeight) / 2;

      // Draw with smooth interpolation
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(imageObj, xOffset, yOffset, drawWidth, drawHeight);
    }

    // Draw text elements
    canvasData.elements.forEach(element => {
      if (element.type === 'text') {
        ctx.font = `${element.isBold ? 'bold ' : ''}${element.isItalic ? 'italic ' : ''}${element.fontSize}px ${element.fontFamily}`;
        ctx.fillStyle = element.color;
        ctx.textBaseline = 'top';

        // Add text shadow for better readability
        ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        ctx.shadowBlur = 2;
        ctx.shadowOffsetX = 1;
        ctx.shadowOffsetY = 1;

        ctx.fillText(element.content, element.x, element.y);

        // Reset shadow
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;

        // Draw selection border if selected
        if (selectedElement === element.id) {
          const textWidth = ctx.measureText(element.content).width;
          ctx.strokeStyle = '#0066ff';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 5]);
          ctx.strokeRect(element.x - 5, element.y - 5, textWidth + 10, element.fontSize + 10);
          ctx.setLineDash([]);

          // Draw resize handles (corners)
          ctx.fillStyle = '#0066ff';
          const handleSize = 8;

          // Top-left
          ctx.fillRect(element.x - handleSize / 2, element.y - handleSize / 2, handleSize, handleSize);
          // Top-right
          ctx.fillRect(element.x + textWidth - handleSize / 2, element.y - handleSize / 2, handleSize, handleSize);
          // Bottom-left
          ctx.fillRect(element.x - handleSize / 2, element.y + element.fontSize - handleSize / 2, handleSize, handleSize);
          // Bottom-right
          ctx.fillRect(element.x + textWidth - handleSize / 2, element.y + element.fontSize - handleSize / 2, handleSize, handleSize);
        }
      }
    });

    animationRef.current = requestAnimationFrame(drawCanvas);
  }, [canvasData.elements, imageObj, selectedElement]);

  // Initialize canvas drawing
  useEffect(() => {
    // Handle keyboard events
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedElement(null);
      }
      // Delete selected element
      if (e.key === 'Delete' && selectedElement) {
        setCanvasData(prev => ({
          ...prev,
          elements: prev.elements.filter(el => el.id !== selectedElement)
        }));
        setSelectedElement(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    animationRef.current = requestAnimationFrame(drawCanvas);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [drawCanvas, selectedElement]);

  // Di dalam onDrop function
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];

    // ✅ PANGGIL onFileUpload KETIKA FILE DI-UPLOAD
    if (onFileUpload) {
      onFileUpload(file);
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setImageSrc(result);
      setCanvasData(prev => ({
        ...prev,
        imageSrc: result
      }));
    };
    reader.readAsDataURL(file);
  }, [onFileUpload]); // ✅ TAMBAHKAN onFileUpload KE DEPENDENCY ARRAY
  // ✅ TAMBAHKAN onFileUpload KE DEPENDENCY ARRAY
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/png": [],
      "image/jpeg": [],
      "image/webp": [],
      "image/svg+xml": [],
    },
    maxFiles: 1,
  });

  // Fungsi untuk menambahkan elemen teks baru
  const addTextElement = (e?: React.MouseEvent<HTMLCanvasElement, MouseEvent>) => {
    let content = "";

    // Tentukan konten berdasarkan pilihan dropdown
    if (selectedTemplate === "custom") {
      content = customText || "Teks Kustom";
    } else {
      const selectedOption = DEFAULT_TEXT_OPTIONS.find(opt => opt.value === selectedTemplate);
      content = selectedOption ? `[${selectedOption.label}]` : "[Teks]";
    }

    // Tentukan posisi
    let x = 100;
    let y = 100;

    if (e && canvasRef.current) {
      const canvas = canvasRef.current;
      const rect = e.currentTarget.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;

      x = (e.clientX - rect.left) * scaleX;
      y = (e.clientY - rect.top) * scaleY;

      e.preventDefault();
    }

    const newElement: TextElement = {
      id: `text-${Date.now()}`,
      type: 'text',
      content,
      x,
      y,
      fontSize: 24,
      fontFamily: 'Arial',
      color: '#000000',
      isBold: false,
      isItalic: false
    };

    setCanvasData(prev => ({
      ...prev,
      elements: [...prev.elements, newElement]
    }));

    setSelectedElement(newElement.id);

    // Reset custom text jika yang dipilih bukan custom
    if (selectedTemplate !== "custom") {
      setCustomText("");
    }
  };


  // Add a text element on canvas double click
  const handleCanvasDoubleClick = (e: React.MouseEvent<HTMLCanvasElement, MouseEvent>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    const newElement: TextElement = {
      id: `text-${Date.now()}`,
      type: 'text',
      content: 'Klik untuk mengedit',
      x,
      y,
      fontSize: 24,
      fontFamily: 'Arial',
      color: '#000000',
      isBold: false,
      isItalic: false
    };

    setCanvasData(prev => ({
      ...prev,
      elements: [...prev.elements, newElement]
    }));

    setSelectedElement(newElement.id);

    // Prevent default behavior
    e.preventDefault();
  };

  // Handle mouse down on canvas for selection and dragging
  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement, MouseEvent>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    // Check if clicked on any element
    let clickedOnElement = false;

    // Check elements in reverse order (top to bottom) to select the topmost element
    for (let i = canvasData.elements.length - 1; i >= 0; i--) {
      const element = canvasData.elements[i];
      if (element.type === 'text') {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.font = `${element.isBold ? 'bold ' : ''}${element.isItalic ? 'italic ' : ''}${element.fontSize}px ${element.fontFamily}`;
          const textWidth = ctx.measureText(element.content).width;

          // Check if clicked on the element (with some padding for easier selection)
          const padding = 5;
          if (x >= element.x - padding && x <= element.x + textWidth + padding &&
            y >= element.y - padding && y <= element.y + element.fontSize + padding) {
            setSelectedElement(element.id);
            setIsDragging(true);
            setDragOffset({
              x: x - element.x,
              y: y - element.y
            });
            clickedOnElement = true;
            break; // Select the topmost element only
          }

          // Check if clicked on resize handle (bottom-right)
          const handleSize = 8;
          if (selectedElement === element.id &&
            x >= element.x + textWidth - handleSize / 2 && x <= element.x + textWidth + handleSize / 2 &&
            y >= element.y + element.fontSize - handleSize / 2 && y <= element.y + element.fontSize + handleSize / 2) {
            setIsResizing(true);
            clickedOnElement = true;
            break;
          }
        }
      }
    }

    if (!clickedOnElement) {
      setSelectedElement(null);
    }

    // Prevent text selection during drag
    e.preventDefault();
  };

  // Handle mouse move for dragging and resizing
  const handleCanvasMouseMove = useCallback(throttle((e: React.MouseEvent<HTMLCanvasElement, MouseEvent>) => {
    if (!isDragging && !isResizing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    if (isDragging && selectedElement) {
      setCanvasData(prev => ({
        ...prev,
        elements: prev.elements.map(el =>
          el.id === selectedElement ? {
            ...el,
            x: x - dragOffset.x,
            y: y - dragOffset.y
          } : el
        )
      }));
    }

    if (isResizing && selectedElement) {
      const element = canvasData.elements.find(el => el.id === selectedElement);
      if (element && element.type === 'text') {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.font = `${element.isBold ? 'bold ' : ''}${element.isItalic ? 'italic ' : ''}${element.fontSize}px ${element.fontFamily}`;
          const textWidth = ctx.measureText(element.content).width;

          // Calculate new font size based on distance from element origin
          const newWidth = Math.max(20, x - element.x); // Minimum width of 20px
          const scaleFactor = newWidth / textWidth;
          const newFontSize = Math.max(12, Math.min(72, element.fontSize * scaleFactor));

          setCanvasData(prev => ({
            ...prev,
            elements: prev.elements.map(el =>
              el.id === selectedElement && el.type === 'text' ? {
                ...el,
                fontSize: newFontSize
              } : el
            )
          }));
        }
      }
    }

    // Prevent text selection during drag
    e.preventDefault();
  }, 16), [isDragging, isResizing, selectedElement, dragOffset, canvasData.elements]); // ~60fps

  // Handle mouse up to stop dragging/resizing
  const handleCanvasMouseUp = (e: React.MouseEvent<HTMLCanvasElement, MouseEvent>) => {
    setIsDragging(false);
    setIsResizing(false);

    // Prevent text selection during drag
    e.preventDefault();
  };

  // Update selected element
  const updateSelectedElement = useCallback((updates: Partial<TextElement>) => {
    if (!selectedElement) return;

    setCanvasData(prev => ({
      ...prev,
      elements: prev.elements.map(el =>
        el.id === selectedElement ? { ...el, ...updates } : el
      )
    }));
  }, [selectedElement]);

  // Export canvas data as JSON
  const exportJSON = () => {
    const dataToExport = {
      ...canvasData,
      // Convert to relative coordinates for better scalability
      elements: canvasData.elements.map(el => ({
        ...el,
        x: el.x / canvasData.canvasWidth,
        y: el.y / canvasData.canvasHeight,
        fontSize: el.fontSize / canvasData.canvasHeight
      }))
    };

    const dataStr = JSON.stringify(dataToExport, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

    const exportFileDefaultName = 'certificate-data.json';

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // Export as image
  const exportImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const image = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = image;
    link.download = 'certificate.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Get selected element data
  const selectedElementData = selectedElement
    ? canvasData.elements.find(el => el.id === selectedElement)
    : null;

  return (
    <ComponentCard title="Sertifikat Image Upload & Editor">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="dz-message flex flex-col items-center m-0!">
          <div {...getRootProps()} className="cursor-pointer border-dashed border-2 p-6 rounded-xl mb-4 text-center transition-all duration-200 hover:border-blue-400 hover:bg-blue-50">
            <input {...getInputProps()} />
            <h4 className="mb-3 font-semibold text-gray-800 text-theme-xl dark:text-white/90">
              {isDragActive ? "Drop Files Here" : "Drag & Drop Files Here"}
            </h4>

            <span className=" text-center mb-5 block w-full max-w-[290px] text-sm text-gray-700 dark:text-gray-400">
              Drag and drop your PNG, JPG, WebP, SVG images here or browse
            </span>

            <span className="font-medium underline text-theme-sm text-brand-500">
              Browse File
            </span>
          </div>

          {imageSrc && (
            <div className="mt-4 relative">
              {/* Panel untuk menambahkan teks baru */}
              <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <h3 className="text-md font-semibold mb-2 text-gray-800">Tambah Teks Baru</h3>
                <div className="flex gap-2">
                  <select
                    value={selectedTemplate}
                    onChange={(e) => setSelectedTemplate(e.target.value)}
                    className="flex-1 p-2 border rounded-md focus:ring-2 focus:ring-blue-300 focus:border-blue-400 transition-all text-sm"
                  >
                    {DEFAULT_TEXT_OPTIONS.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>

                  {selectedTemplate === "custom" && (
                    <input
                      type="text"
                      value={customText}
                      onChange={(e) => setCustomText(e.target.value)}
                      placeholder="Masukkan teks kustom"
                      className="flex-1 p-2 border rounded-md focus:ring-2 focus:ring-blue-300 focus:border-blue-400 transition-all text-sm"
                    />
                  )}

                  <button
                    onClick={() => addTextElement()}
                    className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors text-sm font-medium flex items-center"
                  >
                    <span className="mr-1">+</span> Tambah
                  </button>
                </div>
              </div>

              <div className="relative rounded-lg border border-gray-300 shadow-sm bg-gray-100">
                <canvas
                  ref={canvasRef}
                  width={canvasData.canvasWidth}
                  height={canvasData.canvasHeight}
                  className="w-full h-auto max-h-96 object-contain mx-auto cursor-move"
                  onDoubleClick={handleCanvasDoubleClick}
                  onMouseDown={handleCanvasMouseDown}
                  onMouseMove={handleCanvasMouseMove}
                  onMouseUp={handleCanvasMouseUp}
                  onMouseLeave={handleCanvasMouseUp}
                  onContextMenu={(e) => e.preventDefault()} // Prevent context menu on right click
                  style={{
                    cursor: isDragging ? 'grabbing' : (isResizing ? 'nwse-resize' : 'default'),
                    touchAction: 'none' // Disable touch actions for better mobile support
                  }}
                />
              </div>

              <div className="mt-4 flex gap-2 flex-wrap">
                <button
                  onClick={exportJSON}
                  className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors text-sm font-medium"
                >
                  Export JSON
                </button>

                <button
                  onClick={exportImage}
                  className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors text-sm font-medium"
                >
                  Export Gambar
                </button>

                {selectedElement && (
                  <button
                    onClick={() => {
                      setCanvasData(prev => ({
                        ...prev,
                        elements: prev.elements.filter(el => el.id !== selectedElement)
                      }));
                      setSelectedElement(null);
                    }}
                    className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors text-sm font-medium"
                  >
                    Hapus Elemen
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {imageSrc && selectedElementData && (
          <div className="bg-gray-50 p-4 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Edit Teks</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700">Teks</label>
                <input
                  type="text"
                  value={selectedElementData.content}
                  onChange={(e) => updateSelectedElement({ content: e.target.value })}
                  className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-300 focus:border-blue-400 transition-all text-sm"
                  placeholder="Masukkan teks sertifikat"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700">Ukuran Font</label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="12"
                    max="72"
                    value={selectedElementData.fontSize}
                    onChange={(e) => updateSelectedElement({ fontSize: parseInt(e.target.value) })}
                    className="flex-1"
                  />
                  <span className="text-sm w-12 text-center font-medium bg-gray-100 py-1 px-2 rounded-md">
                    {selectedElementData.fontSize}px
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700">Warna Teks</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={selectedElementData.color}
                    onChange={(e) => updateSelectedElement({ color: e.target.value })}
                    className="w-10 h-10 rounded cursor-pointer border border-gray-300"
                  />
                  <input
                    type="text"
                    value={selectedElementData.color}
                    onChange={(e) => updateSelectedElement({ color: e.target.value })}
                    className="flex-1 p-2 border rounded-md text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700">Jenis Font</label>
                <select
                  value={selectedElementData.fontFamily}
                  onChange={(e) => updateSelectedElement({ fontFamily: e.target.value })}
                  className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-300 focus:border-blue-400 transition-all text-sm"
                >
                  <option value="Arial">Arial</option>
                  <option value="Times New Roman">Times New Roman</option>
                  <option value="Courier New">Courier New</option>
                  <option value="Georgia">Georgia</option>
                  <option value="Verdana">Verdana</option>
                  <option value="Impact">Impact</option>
                  <option value="Comic Sans MS">Comic Sans MS</option>
                </select>
              </div>

              <div className="flex gap-4">
                <label className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-100 cursor-pointer transition-colors">
                  <input
                    type="checkbox"
                    checked={selectedElementData.isBold}
                    onChange={(e) => updateSelectedElement({ isBold: e.target.checked })}
                    className="w-4 h-4 text-blue-500 rounded focus:ring-blue-300"
                  />
                  <span className="font-medium text-sm">Tebal</span>
                </label>

                <label className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-100 cursor-pointer transition-colors">
                  <input
                    type="checkbox"
                    checked={selectedElementData.isItalic}
                    onChange={(e) => updateSelectedElement({ isItalic: e.target.checked })}
                    className="w-4 h-4 text-blue-500 rounded focus:ring-blue-300"
                  />
                  <span className="font-medium text-sm">Miring</span>
                </label>
              </div>

              <button
                onClick={() => setSelectedElement(null)}
                className="w-full py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors font-medium text-sm"
              >
                Tutup Editor
              </button>
            </div>
          </div>
        )}

        {imageSrc && !selectedElementData && (
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <h3 className="text-lg font-semibold mb-2 text-blue-800">Tips</h3>
            <ul className="text-sm text-blue-700 space-y-2">
              <li>• Gunakan dropdown dan tombol "+" untuk menambahkan teks baru</li>
              <li>• Klik dua kali pada canvas untuk menambahkan teks baru</li>
              <li>• Klik pada teks untuk memilihnya</li>
              <li>• Drag teks yang dipilih untuk memindahkan posisinya</li>
              <li>• Gunakan handle di sudut kanan bawah untuk mengubah ukuran</li>
              <li>• Panel edit akan muncul ketika teks dipilih</li>
              <li>• Tekan Delete untuk menghapus teks yang dipilih</li>
            </ul>
          </div>
        )}
      </div>
    </ComponentCard>
  );
});

DropzoneSertifComponent.displayName = "DropzoneSertifComponent";

export default DropzoneSertifComponent;