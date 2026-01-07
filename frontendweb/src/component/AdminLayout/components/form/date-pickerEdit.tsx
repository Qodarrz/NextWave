import { useEffect, useState } from "react";
import Label from "./Label";
import { CalenderIcon } from "../../icons";

type PropsType = {
  id: string;
  onChange?: (dates: any, dateString: string) => void;
  label?: string;
  placeholder?: string;
  value?: string;
};

export default function DatePicker({
  id,
  onChange,
  label,
  placeholder,
  value,
}: PropsType) {
  const [inputValue, setInputValue] = useState<string>("");

  // Format date dari ISO ke format datetime-local
  const formatDateForInput = (dateString: string): string => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      // Handle timezone offset
      const timezoneOffset = date.getTimezoneOffset() * 60000;
      const localDate = new Date(date.getTime() - timezoneOffset);
      
      return localDate.toISOString().slice(0, 16);
    } catch (error) {
      console.error("Error formatting date:", error);
      return dateString;
    }
  };

  useEffect(() => {
    if (value) {
      setInputValue(formatDateForInput(value));
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    
    if (onChange) {
      // Convert back to ISO string for backend
      const isoString = newValue ? new Date(newValue).toISOString() : "";
      onChange([new Date(newValue)], isoString);
    }
  };

  return (
    <div>
      {label && <Label htmlFor={id}>{label}</Label>}

      <div className="relative">
        <input
          id={id}
          type="datetime-local"
          placeholder={placeholder}
          value={inputValue}
          onChange={handleChange}
          className="h-11 w-full rounded-lg border appearance-none px-4 py-2.5 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-hidden focus:ring-3 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 bg-transparent text-gray-800 border-gray-300 focus:border-brand-300 focus:ring-brand-500/20 dark:border-gray-700 dark:focus:border-brand-800"
        />

        <span className="absolute text-gray-500 -translate-y-1/2 pointer-events-none right-3 top-1/2 dark:text-gray-400">
          <CalenderIcon className="size-6" />
        </span>
      </div>
    </div>
  );
}