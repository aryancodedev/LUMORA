import { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AlertUploadProps {
  onUpload: (text: string) => void;
  isLoading?: boolean;
}

export function AlertUpload({ onUpload, isLoading }: AlertUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      onUpload(text);
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      className={cn(
        'surface p-6 flex flex-col items-center justify-center border-2 border-dashed text-center cursor-pointer transition-all duration-200',
        dragActive ? 'border-accent-blue bg-accent-blue/5' : 'border-border-primary hover:border-border-hover',
        isLoading && 'opacity-60 pointer-events-none'
      )}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".log,.txt"
        onChange={handleChange}
        className="hidden"
      />

      <div className="w-10 h-10 rounded-full bg-bg-surface flex items-center justify-center mb-3">
        {fileName ? (
          <FileText className="w-5 h-5 text-accent-cyan" />
        ) : (
          <Upload className="w-5 h-5 text-text-tertiary" />
        )}
      </div>

      {fileName ? (
        <div className="space-y-1">
          <p className="text-[13px] font-medium text-text-primary truncate max-w-xs">{fileName}</p>
          <p className="text-[11px] text-success flex items-center gap-1 justify-center">
            <CheckCircle className="w-3 h-3" /> Log file parsed successfully
          </p>
        </div>
      ) : (
        <div className="space-y-1">
          <p className="text-[13px] font-medium text-text-primary">
            Click to upload or drag log file
          </p>
          <p className="text-[11px] text-text-tertiary">
            Supports BGL .log or .txt files (Max 10MB)
          </p>
        </div>
      )}
    </div>
  );
}
