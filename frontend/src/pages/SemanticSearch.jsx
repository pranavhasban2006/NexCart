import React, { useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSemanticSearch } from '../redux/slices/productsSlice';

const SemanticSearch = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q');
  const dispatch = useDispatch();

  const { semanticProducts, semanticLoading, semanticError } = useSelector((state) => state.products);

  useEffect(() => {
    if (query) {
      dispatch(fetchSemanticSearch({ query }));
    }
  }, [dispatch, query]);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-12 xl:px-16 py-12 min-h-screen bg-gray-50">
      {/* Header */}
      <div className="max-w-4xl mx-auto text-center mb-12">
        <h1 className="text-4xl font-extrabold text-[#A38EAD] tracking-tight mb-4 flex items-center justify-center gap-3">
          AI Semantic Search ✨
        </h1>
        <p className="text-lg text-gray-600">
          Showing AI-curated results for <span className="font-semibold text-gray-900">"{query}"</span>
        </p>
      </div>

      {/* Main Content Area */}
      <div className="w-full max-w-7xl mx-auto">
        {semanticLoading ? (
            <div className="flex flex-col justify-center items-center p-20">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-[#A38EAD] mb-4"></div>
                <p className="text-xl text-gray-600 animate-pulse font-medium">Our AI is analyzing your intent and finding the best matches...</p>
            </div>
        ) : semanticError ? (
            <div className="flex justify-center items-center p-20 text-red-500 font-bold bg-red-50 rounded-xl border border-red-100">
                <p className="text-lg">Error: {semanticError}</p>
            </div>
        ) : semanticProducts?.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-20 bg-white rounded-2xl shadow-sm border border-gray-100">
             <p className="text-2xl font-bold text-gray-800 mb-2">No relevant products found.</p>
             <p className="text-gray-500">Our AI couldn't find a strong match for your search. Try a different query.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {semanticProducts?.map((item, index) => {
              const product = item.product;
              const matchScore = (item.similarity * 100).toFixed(0);
              return (
                <div key={product._id || index} className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden flex flex-col h-full transform hover:-translate-y-1">
                  
                  {/* Image & Score Badge */}
                  <div className="relative w-full aspect-[4/3] overflow-hidden bg-gray-100">
                    <img 
                      src={product.images?.[0]?.url || 'https://via.placeholder.com/400x300'} 
                      alt={product.images?.[0]?.altText || product.name}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-sm flex items-center gap-2 border border-gray-100">
                        <span className="relative flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                        </span>
                        <span className="text-sm font-extrabold text-gray-800">{matchScore}% Match</span>
                    </div>
                  </div>
                  
                  {/* Details */}
                  <div className="p-6 flex flex-col flex-grow">
                    <Link to={`/product/${product._id}`} className="block mb-2">
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-[#A38EAD] transition-colors">{product.name}</h3>
                      <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold">{product.brand}</p>
                    </Link>
                    
                    <p className="text-lg font-bold text-gray-900 mb-4">${product.price.toFixed(2)}</p>
                    
                    {/* AI Reason Box */}
                    <div className="mt-auto bg-[#A38EAD]/5 p-5 rounded-xl border border-[#A38EAD]/20 shadow-sm relative overflow-hidden group-hover:border-[#A38EAD]/40 transition-colors">
                        <div className="absolute top-0 left-0 w-1.5 h-full bg-[#A38EAD] opacity-80"></div>
                        <div className="pl-2">
                            <p className="text-sm text-gray-800 font-medium italic leading-relaxed">
                            "{item.reason}"
                            </p>
                            <p className="text-[10px] text-[#A38EAD] mt-3 font-bold uppercase tracking-wider flex justify-end items-center gap-1">
                            Powered by AI ✨
                            </p>
                        </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default SemanticSearch;
