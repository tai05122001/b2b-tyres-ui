import * as React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, Package, DollarSign, MapPin, Building2, FileText } from 'lucide-react';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { Button } from '@/components/ui/button';
import { StatusIndicator } from '@/components/common/StatusIndicator';
import { BaseModal } from '@/components/common/BaseModal';
import { Skeleton } from '@/components/ui/skeleton';
import { useTyreById } from '@/hooks/useTyreService';
import { cn } from '@/utils/cn';
import { formatCurrencyUSD } from '@/utils/string';
import defaultTyreImage from '@/assets/default.png';
import defaultTyreImage2 from '@/assets/default_2.png';
import defaultTyreImage3 from '@/assets/default_3.png';
import defaultTyreImage4 from '@/assets/default_4.png';

const TyreDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const tyreId = id ? Number.parseInt(id, 10) : undefined;
  const { data: tyre, isLoading, error } = useTyreById(tyreId, {
    enabled: !!id && !Number.isNaN(tyreId),
  });  

  const [selectedImage, setSelectedImage] = React.useState(0);
  const [isPreviewOpen, setIsPreviewOpen] = React.useState(false);
  const images = [defaultTyreImage, defaultTyreImage2, defaultTyreImage3, defaultTyreImage4];

  const breadcrumbItems = [
    { label: 'Tyres', href: '/tyres' },
    { label: 'Tyre Details' },
  ];

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
        staggerChildren: 0.1,
      },
    },
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="py-6 space-y-6 bg-main-content-bg">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-6 w-32" />
        </div>
        <div className="bg-table-bg border border-table-border-color rounded-none p-6 lg:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-5 space-y-4">
              <Skeleton className="aspect-square w-full" />
            </div>
            <div className="lg:col-span-7 space-y-6">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !tyre) {
    return (
      <div className="py-6 space-y-6 bg-main-content-bg">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-foreground">Tyre Details</h1>
          <Breadcrumb items={breadcrumbItems} />
        </div>
        <div className="bg-table-bg border border-table-border-color rounded-none p-6 lg:p-8">
          <div className="text-center py-12">
            <p className="text-error mb-4">
              {error ? 'Failed to load tyre details. Please try again.' : 'Tyre not found.'}
            </p>
            <Button onClick={() => navigate('/tyres')} variant="default">
              <ChevronLeft className="h-4 w-4 mr-2" />
              Back to Tyres List
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="py-6 space-y-6 bg-main-content-bg"
    >
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-foreground">Tyre Details</h1>
        <Breadcrumb items={breadcrumbItems} />
      </div>

      <div className="bg-table-bg border border-table-border-color rounded-none p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Left Column - Images */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center mb-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate('/tyres')}
                className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors -ml-2 cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>
            </div>
            <button
              type="button"
              className="aspect-square rounded-none bg-muted/30 flex items-center justify-center overflow-hidden table-dark-border cursor-pointer hover:bg-muted/50 transition-colors border-0 p-0"
              onClick={() => setIsPreviewOpen(true)}
              aria-label="View full image"
            >
              <img 
                src={images[selectedImage]} 
                alt={tyre.productName || 'Tyre image'}
                className="object-cover object-center max-w-[90%] max-h-[90%] pointer-events-none"
              />
            </button>
            <div className="grid grid-cols-4 gap-4 bg-pagination-page-hover-bg rounded-sm">
              {images.map((img, index) => (
                <button
                  key={`${index}-${img}`}
                  onClick={() => setSelectedImage(index)}
                  className={cn(
                    "aspect-square rounded-none table-dark-border flex items-center justify-center p-2 bg-table-bg transition-all cursor-pointer",
                    selectedImage === index 
                      ? "border-pagination-page-active-bg bg-pagination-page-active-bg rounded-sm" 
                      : "border-transparent"
                  )}
                >
                  <img src={img} alt={`Thumbnail ${index + 1}`} className="max-w-full max-h-full object-cover object-center" />
                </button>
              ))}
            </div>
          </div>

          {/* Right Column - Info */}
          <div className="lg:col-span-7 space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <div>
                <h2 className="text-2xl font-bold text-foreground leading-tight">
                  {tyre.brand} {tyre.productName}
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {tyre.pattern && (
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Pattern</div>
                  <div className="text-foreground font-medium">{tyre.pattern}</div>
                </div>
              )}

              {(tyre.loadIndex || tyre.speedSymbol) && (
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Load Index / Speed Symbol</div>
                  <div className="text-foreground font-medium">
                    {[tyre.loadIndex, tyre.speedSymbol].filter(Boolean).join('') || '-'}
                  </div>
                </div>
              )}
              </div>

              <div className="flex items-center gap-4">
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Stock Status</div>
                  <StatusIndicator 
                    variant={tyre.quantity > 0 ? "green" : "red"}
                    label={tyre.quantity > 0 ? "In Stock" : "Out of Stock"}
                  />
                </div>
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Quantity</div>
                  <div className="text-foreground font-semibold text-lg">{tyre.quantity.toLocaleString()}</div>
                </div>
              </div>
            </div>

            {/* Pricing Information */}
            {(tyre.fobCost || tyre.fobSpPrice || tyre.cifPortCost) && (
              <div className="space-y-3 pt-4 border-t table-dark-border-top">
                <h3 className="font-semibold text-foreground flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Pricing Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {tyre.fobCost !== undefined && (
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">FOB Cost</div>
                      <div className="text-foreground font-semibold">{formatCurrencyUSD(tyre.fobCost)}</div>
                    </div>
                  )}
                  {tyre.fobSpPrice !== undefined && (
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">FOB SP Price</div>
                      <div className="text-foreground font-semibold">{formatCurrencyUSD(tyre.fobSpPrice)}</div>
                    </div>
                  )}
                  {tyre.cifPortCost !== undefined && (
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">CIF Port Cost</div>
                      <div className="text-foreground font-semibold">{formatCurrencyUSD(tyre.cifPortCost)}</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Product Details */}
            <div className="space-y-3 pt-4 border-t table-dark-border-top">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <Package className="h-5 w-5" />
                Product Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {tyre.qpc !== undefined && (
                  <div>
                    <div className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                      <Package className="h-3 w-3" />
                      Quantity per container
                    </div>
                    <div className="text-foreground font-medium">{tyre.qpc}</div>
                  </div>
                )}
                {tyre.groupName && (
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Group Name</div>
                    <div className="text-foreground font-medium">{tyre.groupName}</div>
                  </div>
                )}
                {tyre.origin && (
                  <div>
                    <div className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      Origin
                    </div>
                    <div className="text-foreground font-medium">{tyre.origin}</div>
                  </div>
                )}
                {tyre.dot && (
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">DOT</div>
                    <div className="text-foreground font-medium">{tyre.dot}</div>
                  </div>
                )}
                {tyre.cifPort && (
                  <div>
                    <div className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      CIF Port
                    </div>
                    <div className="text-foreground font-medium">{tyre.cifPort}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            {(tyre.description || tyre.remark) && (
              <div className="space-y-3 pt-4 border-t table-dark-border-top">
                <h3 className="font-semibold text-foreground flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Additional Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {tyre.description && (
                  <div>
                    <div className="text-sm text-muted-foreground mb-2">Description</div>
                    <div className="text-foreground">{tyre.description}</div>
                  </div>
                )}
                {tyre.remark && (
                  <div>
                    <div className="text-sm text-muted-foreground mb-2">Remark</div>
                    <div className="text-foreground">{tyre.remark}</div>
                  </div>
                )}
                </div>
              </div>
            )}

            {/* Supplier Information */}
            {(tyre.supplierName || tyre.supplierCode) && (
              <div className="space-y-3 pt-4 border-t table-dark-border-top">
                <h3 className="font-semibold text-foreground flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Supplier Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {tyre.supplierName && (
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Supplier Name</div>
                      <div className="text-foreground font-medium">{tyre.supplierName}</div>
                    </div>
                  )}
                  {tyre.supplierCode && (
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Supplier Code</div>
                      <div className="text-foreground font-medium">{tyre.supplierCode}</div>
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
      
      {/* Image Preview Modal */}
      <BaseModal
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        size="full"
        hideHeader={true}
        className="bg-transparent border-0 shadow-none rounded-none p-0"
        contentClassName="flex items-center justify-center p-0 overflow-hidden rounded-none bg-black/80 backdrop-blur-sm w-full h-full"
        closeButtonClassName="text-white hover:text-white/80 opacity-100"
      >
        <button
          type="button"
          className="relative w-full h-full flex items-center justify-center cursor-zoom-out bg-transparent border-0 p-0"
          onClick={() => setIsPreviewOpen(false)}
          aria-label="Close image preview"
        >
          <img 
            src={images[selectedImage]} 
            alt={tyre.productName || 'Tyre image'} 
            className="max-w-[95%] max-h-[95%] object-contain object-center transition-transform duration-300 ease-in-out pointer-events-none"
          />
        </button>
      </BaseModal>
    </motion.div>
  );
};

TyreDetailPage.displayName = 'TyreDetailPage';

export default TyreDetailPage;
