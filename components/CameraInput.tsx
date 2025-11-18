
import React, { useRef, useState } from 'react';
import { Camera, Upload, CheckCircle, Trash2 } from 'lucide-react';

interface CameraInputProps {
  label: string;
  onCapture: (base64: string | null) => void;
  required?: boolean;
}

const CameraInput: React.FC<CameraInputProps> = ({ label, onCapture, required }) => {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        setImageSrc(base64);
        onCapture(base64);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const openCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsCameraOpen(true);
      }
    } catch (error) {
      console.error("Error accessing camera:", error);
      alert("Não foi possível acessar a câmera. Verifique as permissões.");
    }
  };

  const takePicture = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      canvas.getContext('2d')?.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setImageSrc(dataUrl);
      onCapture(dataUrl);
      closeCamera();
    }
  };

  const closeCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraOpen(false);
  };
  
  const clearImage = () => {
    setImageSrc(null);
    onCapture(null);
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-700 mb-1">{label} {required && <span className="text-red-500">*</span>}</label>
      <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
        {imageSrc ? (
          <div className="relative">
            <img src={imageSrc} alt="Preview" className="h-48 w-auto rounded-md" />
            <button
                type="button"
                onClick={clearImage}
                className="absolute top-1 right-1 bg-white p-1 rounded-full text-red-500 hover:bg-red-100"
            >
                <Trash2 size={20} />
            </button>
          </div>
        ) : (
          <div className="space-y-1 text-center">
            <div className="flex text-sm text-gray-600">
                <div className="flex flex-col sm:flex-row gap-4">
                     <button
                        type="button"
                        onClick={openCamera}
                        className="relative cursor-pointer bg-white rounded-md font-medium text-teltex-blue hover:text-teltex-blue-dark focus-within:outline-none flex items-center justify-center gap-2 px-4 py-2 border border-gray-300"
                    >
                        <Camera size={20}/>
                        <span>Tirar Foto</span>
                    </button>
                     <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="relative cursor-pointer bg-white rounded-md font-medium text-teltex-blue hover:text-teltex-blue-dark focus-within:outline-none flex items-center justify-center gap-2 px-4 py-2 border border-gray-300"
                    >
                         <Upload size={20}/>
                        <span>Carregar</span>
                         <input ref={fileInputRef} type="file" accept="image/*" className="sr-only" onChange={handleFileChange} />
                    </button>
                </div>
            </div>
            <p className="text-xs text-gray-500">PNG, JPG, GIF até 10MB</p>
          </div>
        )}
      </div>

       {isCameraOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex flex-col items-center justify-center z-50 p-4">
            <video ref={videoRef} className="w-full max-w-lg h-auto rounded-lg" playsInline />
            <div className="mt-4 flex gap-4">
                 <button onClick={takePicture} className="bg-teltex-green text-white px-6 py-3 rounded-lg font-bold">Capturar</button>
                 <button onClick={closeCamera} className="bg-teltex-red text-white px-6 py-3 rounded-lg font-bold">Cancelar</button>
            </div>
        </div>
      )}
    </div>
  );
};

export default CameraInput;

