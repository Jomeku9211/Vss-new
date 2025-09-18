import React from 'react';
import { ArrowLeft, ArrowRight, ShoppingCart, Edit, Trash2 } from 'lucide-react';
import { ProductCombinationCard } from '../ProductCombinationCard';

interface ProductConfigurationStepProps {
  selectedCategory: string;
  productDetails: any;
  combinations: any[];
  onUpdate: (combination: any) => void;
  onAddToCart: (product: any) => void;
  onEditItem: (item: any, index: number) => void;
  onDeleteItem: (index: number) => void;
  onPrevious: () => void;
  onNext: () => void;
  cart: any[];
  clientDetails: any;
  selectedClient: any;
}

export function ProductConfigurationStep({
  selectedCategory,
  productDetails,
  combinations,
  onUpdate,
  onAddToCart,
  onEditItem,
  onDeleteItem,
  onPrevious,
  onNext,
  cart,
  clientDetails,
  selectedClient
}: ProductConfigurationStepProps) {
  const hasItemsInCart = cart.length > 0;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Configure Products</h1>
        <p className="text-gray-600">Step 3: Configure product specifications and add to cart</p>
      </div>

      {/* Order Summary */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <ShoppingCart className="w-5 h-5" />
          Order Summary
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Client Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Client Details</h3>
            <div className="space-y-1 text-sm text-gray-600">
              <div><span className="font-medium">Name:</span> {selectedClient?.clientName || clientDetails.clientName || 'N/A'}</div>
              <div><span className="font-medium">Firm:</span> {selectedClient?.firmName || clientDetails.firmName || 'N/A'}</div>
              <div><span className="font-medium">City:</span> {selectedClient?.city || clientDetails.city || 'N/A'}</div>
              {selectedClient?.phone || clientDetails.phone ? (
                <div><span className="font-medium">Phone:</span> {selectedClient?.phone || clientDetails.phone}</div>
              ) : null}
            </div>
          </div>

          {/* Product Category */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Product Category</h3>
            <div className="text-sm text-gray-600">
              <div className="font-medium text-blue-700 text-lg">
                {selectedCategory?.replace(/_/g, ' ').toUpperCase() || 'N/A'}
              </div>
            </div>
          </div>

          {/* Product Details */}
          <div className="bg-green-50 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Product Details</h3>
            <div className="space-y-1 text-sm text-gray-600">
              <div><span className="font-medium">Company:</span> {productDetails.company || 'N/A'}</div>
              <div><span className="font-medium">Grade:</span> {productDetails.grade || 'N/A'}</div>
              <div><span className="font-medium">Color:</span> {productDetails.color || 'N/A'}</div>
              <div><span className="font-medium">Coating:</span> {productDetails.coating || 'N/A'}</div>
              <div><span className="font-medium">Temper:</span> {productDetails.temper || 'N/A'}</div>
              <div><span className="font-medium">Guard Film:</span> {productDetails.guardFilm || 'N/A'}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Product Combinations */}
        <div className="lg:col-span-2">
          <div className="space-y-6">
            {combinations.map((combination, index) => (
              <ProductCombinationCard
                key={combination.id || index}
                combination={combination}
                onUpdate={onUpdate}
                onAddToCart={onAddToCart}
                productCategory={selectedCategory}
                productDetails={productDetails}
                cart={cart}
              />
            ))}
            
            {combinations.length === 0 && (
              <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
                <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-semibold text-gray-700 mb-2">No Products Configured</h3>
                <p className="text-gray-500">Configure product specifications to add items to your cart.</p>
              </div>
            )}
          </div>
        </div>

        {/* Cart Preview */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm sticky top-6">
            <div className="border-b border-gray-100 px-4 py-3">
              <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                <ShoppingCart className="w-5 h-5" />
                Cart Preview ({cart.length})
              </h2>
            </div>
            <div className="p-4">
              {cart.length > 0 ? (
                <div className="space-y-4">
                  {/* Cart Summary */}
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6 mb-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <h3 className="text-lg font-bold text-gray-800">Order Summary</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="text-center bg-white rounded-lg p-4 shadow-sm border border-blue-100">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <ShoppingCart className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="text-3xl font-bold text-blue-700 mb-1">{cart.length}</div>
                        <div className="text-sm font-medium text-gray-600">Products</div>
                      </div>
                      <div className="text-center bg-white rounded-lg p-4 shadow-sm border border-green-100">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <div className="text-green-600 font-bold text-lg">⚖</div>
                        </div>
                        <div className="text-3xl font-bold text-green-700 mb-1">
                          {cart.reduce((sum, item) => sum + (item.totalWeight || 0), 0).toFixed(1)} kg
                        </div>
                        <div className="text-sm font-medium text-gray-600">Total Weight</div>
                      </div>
                      <div className="text-center bg-white rounded-lg p-4 shadow-sm border border-emerald-100">
                        <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <div className="text-emerald-600 font-bold text-lg">₹</div>
                        </div>
                        <div className="text-3xl font-bold text-emerald-700 mb-1">
                          ₹{cart.reduce((sum, item) => sum + (item.totalAmountWithGST || 0), 0).toFixed(0)}
                        </div>
                        <div className="text-sm font-medium text-gray-600">Total Value</div>
                      </div>
                    </div>
                  </div>

                  {/* Cart Items */}
                  <div className="space-y-3">
                    {cart.map((item, index) => (
                      <div key={index} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                        {/* Product Header */}
                        <div className="flex justify-between items-start mb-3">
                          <div className="font-medium text-sm text-gray-800">
                            {item.category?.replace(/_/g, ' ').toUpperCase()} - {item.company}
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded">
                              Item #{index + 1}
                            </div>
                            <button
                              onClick={() => onEditItem(item, index)}
                              className="p-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded transition-colors"
                              title="Edit item"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              onClick={() => onDeleteItem(index)}
                              className="p-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors"
                              title="Delete item"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                        
                        {/* Product Category & Company */}
                        <div className="bg-blue-50 rounded p-2 mb-3">
                          <div className="text-xs text-blue-700 font-medium mb-1">Product Information</div>
                          <div className="grid grid-cols-2 gap-2 text-xs text-blue-600">
                            <div><span className="font-medium">Category:</span> {item.category?.replace(/_/g, ' ').toUpperCase() || 'N/A'}</div>
                            <div><span className="font-medium">Company:</span> {item.company || 'N/A'}</div>
                          </div>
                        </div>
                        
                        {/* Product Specifications */}
                        <div className="bg-green-50 rounded p-2 mb-3">
                          <div className="text-xs text-green-700 font-medium mb-1">Product Specifications</div>
                          <div className="grid grid-cols-2 gap-2 text-xs text-green-600">
                            <div><span className="font-medium">Grade:</span> {item.grade || 'N/A'}</div>
                            <div><span className="font-medium">Color:</span> {item.color || 'N/A'}</div>
                            <div><span className="font-medium">Coating:</span> {item.coating || 'N/A'}</div>
                            <div><span className="font-medium">Temper:</span> {item.temper || 'N/A'}</div>
                            <div><span className="font-medium">Guard Film:</span> {item.guardFilm || 'N/A'}</div>
                            <div><span className="font-medium">Rate:</span> ₹{item.rate || '0.00'}/kg</div>
                            <div><span className="font-medium">Amount:</span> ₹{item.includeGST ? (item.totalAmountWithGST || 0).toFixed(2) : (item.totalAmount || 0).toFixed(2)} {item.includeGST ? '(With GST)' : '(Without GST)'}</div>
                          </div>
                        </div>
                        
                        {/* Dimensions & Physical Properties */}
                        <div className="bg-yellow-50 rounded p-2 mb-3">
                          <div className="text-xs text-yellow-700 font-medium mb-1">Dimensions & Physical Properties</div>
                          <div className="space-y-1 text-xs text-yellow-600">
                            <div className="flex justify-between">
                              <span className="font-medium">Thickness:</span>
                              <span>{item.thickness}mm</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="font-medium">Width:</span>
                              <span>{item.width}mm</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="font-medium">Length:</span>
                              <span>{item.length}mm</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="font-medium">Pieces:</span>
                              <span>{item.pieces}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="font-medium">Total Weight:</span>
                              <span>{item.totalWeight?.toFixed(2) || '0.00'} kg</span>
                            </div>
                          </div>
                        </div>
                        
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <ShoppingCart className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                  <p>Your cart is empty</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="mt-8 flex justify-between">
        <button
          onClick={onPrevious}
          className="flex items-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Previous
        </button>
        
        <button
          onClick={onNext}
          disabled={!hasItemsInCart}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
            hasItemsInCart
              ? 'bg-blue-500 text-white hover:bg-blue-600'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          Next: Review Order
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}