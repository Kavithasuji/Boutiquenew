import { useState, useRef, useCallback } from "react";
import { Upload, X, Search, Loader2, AlertCircle, Image as ImageIcon } from "lucide-react";
import toast from "react-hot-toast";
import { searchByImage, type ImageSearchResult } from "../services/ai.service";
import SimilarityProductCard from "../components/common/SimilarityProductCard";

const ImageSearch = () => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<ImageSearchResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      validateAndSetFile(droppedFile);
    }
  }, []);

  const validateAndSetFile = (selectedFile: File) => {
    const validTypes = ['image/png', 'image/jpeg', 'image/webp'];
    
    if (!validTypes.includes(selectedFile.type)) {
      toast.error('Please upload a PNG, JPEG, or WebP image');
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    setFile(selectedFile);
    setError(null);
    
    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      validateAndSetFile(selectedFile);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setPreview(null);
    setResults([]);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSearch = async () => {
    if (!file) {
      toast.error('Please select an image first');
      return;
    }

    setLoading(true);
    setError(null);
    setResults([]);

    try {
      const searchResults = await searchByImage(file);
      
      if (searchResults.length === 0) {
        setError('No similar products found. Try a different image.');
        toast('No similar products found');
      } else {
        setResults(searchResults);
        toast.success(`Found ${searchResults.length} similar products`);
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to search. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0a0a] to-[#111111] py-12 px-4">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-light uppercase tracking-[2px] text-white mb-4">
            Search by Image
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Upload a product image and discover visually similar products.
          </p>
        </div>

        {/* Upload Section */}
        <div className="max-w-3xl mx-auto mb-12">
          {!preview ? (
            /* Upload Area */
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`
                relative rounded-3xl border-2 border-dashed p-12 text-center cursor-pointer
                transition-all duration-300
                ${isDragging 
                  ? 'border-[#d72638] bg-[#d72638]/10' 
                  : 'border-white/20 bg-[#181818] hover:border-[#d72638]/40 hover:bg-[#1d1d1d]'
                }
              `}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileSelect}
                className="hidden"
              />
              
              <div className="flex flex-col items-center gap-4">
                <div className={`
                  h-20 w-20 rounded-full flex items-center justify-center
                  transition-all duration-300
                  ${isDragging ? 'bg-[#d72638]/20' : 'bg-white/5'}
                `}>
                  <Upload 
                    size={32} 
                    className={`
                      transition-colors duration-300
                      ${isDragging ? 'text-[#d72638]' : 'text-gray-400'}
                    `}
                  />
                </div>
                
                <div>
                  <p className="text-lg text-white mb-2">
                    {isDragging ? 'Drop your image here' : 'Click to upload or drag & drop'}
                  </p>
                  <p className="text-sm text-gray-500">
                    PNG, JPEG, or WebP (max 5MB)
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* Preview Area */
            <div className="relative rounded-3xl border border-white/10 bg-[#181818] p-6">
              <button
                onClick={handleRemoveFile}
                className="absolute top-4 right-4 h-10 w-10 rounded-full bg-black/50 flex items-center justify-center text-white hover:bg-[#d72638] transition-colors duration-300 z-10"
              >
                <X size={20} />
              </button>

              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-1">
                  <img
                    src={preview}
                    alt="Preview"
                    className="w-full h-64 md:h-80 object-cover rounded-2xl"
                  />
                </div>

                <div className="flex flex-col justify-center gap-4 flex-1">
                  <div>
                    <h3 className="text-xl text-white mb-2">{file?.name}</h3>
                    <p className="text-sm text-gray-400">
                      {(file?.size || 0) / 1024 / 1024 < 1 
                        ? `${(file?.size || 0) / 1024} KB` 
                        : `${((file?.size || 0) / 1024 / 1024).toFixed(2)} MB`
                      }
                    </p>
                  </div>

                  <button
                    onClick={handleSearch}
                    disabled={loading}
                    className={`
                      flex items-center justify-center gap-3 rounded-full px-8 py-4
                      transition-all duration-300
                      ${loading 
                        ? 'bg-gray-600 cursor-not-allowed' 
                        : 'bg-[#d72638] hover:bg-[#b31f2f] hover:shadow-[0_10px_40px_rgba(215,38,56,0.4)]'
                      }
                      text-white font-medium uppercase tracking-[2px]
                    `}
                  >
                    {loading ? (
                      <>
                        <Loader2 size={20} className="animate-spin" />
                        Finding similar products...
                      </>
                    ) : (
                      <>
                        <Search size={20} />
                        Search for Similar Products
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="max-w-3xl mx-auto mb-8">
            <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 flex items-start gap-4">
              <AlertCircle size={24} className="text-red-400 flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-lg text-white mb-2">Search Error</h3>
                <p className="text-gray-400">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Results Section */}
        {results.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl text-white">
                Similar Products ({results.length})
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {results.map((product) => (
                <SimilarityProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && results.length === 0 && !preview && (
          <div className="text-center py-16">
            <div className="h-24 w-24 mx-auto mb-6 rounded-full bg-white/5 flex items-center justify-center">
              <ImageIcon size={40} className="text-gray-500" />
            </div>
            <h3 className="text-xl text-white mb-2">Start Your Visual Search</h3>
            <p className="text-gray-400 max-w-md mx-auto">
              Upload an image of a product to find similar items from our collection
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageSearch;