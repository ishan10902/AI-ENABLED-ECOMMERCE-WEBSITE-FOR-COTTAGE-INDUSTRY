import React, { useContext, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ShopContext } from '../context/ShopContext';
import staricon from '../assets/star_icon.png'
import stardullicon from '../assets/star_dull_icon.png'
import axios from 'axios'
import { toast } from 'react-toastify'

const Product = () => {

  const { productId } = useParams();
  const { products, currency, addToCart, backendUrl, token } = useContext(ShopContext);
  const [productData, setProductData] = useState(false);
  const [image, setImage] = useState('')
  const [size, setSize] = useState('')
  // customization state
  const [showCustomizer, setShowCustomizer] = useState(false)
  const [customColor, setCustomColor] = useState('')
  const [customPattern, setCustomPattern] = useState('')
  const [customText, setCustomText] = useState('')
  const [customTextSize, setCustomTextSize] = useState(18)
  const [customTextX, setCustomTextX] = useState(50)
  const [customTextY, setCustomTextY] = useState(50)
  const [customTextColor, setCustomTextColor] = useState('#111827')
  const [customTextFont, setCustomTextFont] = useState('default')
  const [customImageUrl, setCustomImageUrl] = useState('')
  const [customImageX, setCustomImageX] = useState(50)
  const [customImageY, setCustomImageY] = useState(50)
  const [customImageScale, setCustomImageScale] = useState(1)
  const [customImageRotate, setCustomImageRotate] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [designPrompt, setDesignPrompt] = useState('')
  const [designUrl, setDesignUrl] = useState('')
  const [generatingDesign, setGeneratingDesign] = useState(false)
  const [customizeMode, setCustomizeMode] = useState('manual')

  const clamp = (n, min, max) => Math.max(min, Math.min(max, n))

  const clampCenterPercent = (nextX, nextY, containerRect, overlaySizePx) => {
    if (!containerRect || !overlaySizePx) {
      return {
        x: clamp(nextX, 0, 100),
        y: clamp(nextY, 0, 100)
      }
    }
    const halfW = overlaySizePx / 2
    const halfH = overlaySizePx / 2
    const minX = (halfW / containerRect.width) * 100
    const maxX = 100 - minX
    const minY = (halfH / containerRect.height) * 100
    const maxY = 100 - minY
    return {
      x: clamp(nextX, minX, maxX),
      y: clamp(nextY, minY, maxY)
    }
  }

  const fetchProductData = async () => {

    products.map((item) => {
      if (item._id === productId) {
        setProductData(item)
        setImage(item.image[0])
        return null;
      }
    })

  }


  useEffect(() => {
    fetchProductData();
  }, [productId, products])

  // Auto-increment view count when product page loads
  useEffect(() => {
    if (!productId) return
    axios.post(backendUrl + `/api/product/${productId}/view`).catch(() => { })
  }, [productId])
  const customizationEnabled = !!productData?.customization?.enabled
  const maxTextLength = Number(productData?.customization?.maxTextLength || 0)
  const colors = Array.isArray(productData?.customization?.colors) ? productData.customization.colors : []
  const patterns = Array.isArray(productData?.customization?.patterns) ? productData.customization.patterns : []
  const allowImage = !!productData?.customization?.allowImage
  const maskUrl = (typeof productData?.customization?.maskUrl === 'string' ? productData.customization.maskUrl : '').trim()

  const onUpload = async (file) => {
    if (!file) return
    if (!['image/png', 'image/jpeg', 'image/jpg'].includes(file.type)) {
      alert('Only PNG/JPG images are allowed')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('Image exceeds 5MB size limit')
      return
    }
    try {
      setUploading(true)
      const fd = new FormData()
      fd.append('image', file)
      const res = await axios.post(backendUrl + '/api/upload/customization-image', fd, { headers: { token } })
      if (res?.data?.success && res.data.url) setCustomImageUrl(res.data.url)
    } catch (err) {
      console.error(err)
    } finally {
      setUploading(false)
    }
  }

  const handleAddToCart = () => {
    if (!size) {
      toast.error('Select Product Size')
      return
    }
    const customization = customizationEnabled ? {
      color: customColor || undefined,
      ...(customizeMode === 'manual' ? {
        pattern: customPattern || undefined,
        text: (maxTextLength > 0 ? (customText || '') : '')?.slice(0, maxTextLength || 999),
        textSize: customText ? customTextSize : undefined,
        textX: customText ? customTextX : undefined,
        textY: customText ? customTextY : undefined,
        textColor: customText ? (customTextColor || undefined) : undefined,
        fontStyle: customText && customTextFont !== 'default' ? customTextFont : undefined,
        imageUrl: customImageUrl || undefined,
        imageX: customImageUrl ? customImageX : undefined,
        imageY: customImageUrl ? customImageY : undefined,
        imageScale: customImageUrl ? customImageScale : undefined,
        imageRotate: customImageUrl ? customImageRotate : undefined
      } : {
        designUrl: designUrl || undefined,
        designPrompt: designPrompt ? designPrompt.slice(0, 300) : undefined
      })
    } : undefined
    addToCart(productData._id, size, customization)
    setShowCustomizer(false)
  }


  return productData ? (
    <div className='border-t-2 pt-10 transition-opacity ease-in duration-500 opacity-100'>
      {/*Productdata */}
      <div className='flex gap-12 sm:gap-12 flex-col sm:flex-row'>

        {/*product images */}
        <div className='flex-1 flex flex-col-reverse gap-3 sm:flex-row'>
          <div className='flex sm:flex-col overflow-x-auto sm:overflow-y-scroll justify-between sm:justify-normal sm:w-[18.7%] w-full'>
            {
              productData.image.map((item, index) => (
                <img onClick={() => setImage(item)} src={item} key={index} className='w-[24%] sm:w-full sm:mb-3 flex-shrink-0 cursor-pointer' alt="" />
              ))
            }
          </div>
          <div className='w-full sm:w-[80%]'>
            <img className='w-full h-auto' src={image} alt="" />
          </div>

        </div>
        {/*product info */}
        <div className='flex-1'>
          <h1 className='font-medium text-2xl mt-2'>{productData.name}</h1>
          <div className='flex items-center gap-1 mt-2'>
            <img src={staricon} alt="" className="w-3 5" />
            <img src={staricon} alt="" className="w-3 5" />
            <img src={staricon} alt="" className="w-3 5" />
            <img src={staricon} alt="" className="w-3 5" />
            <img src={stardullicon} alt="" className="w-3 5" />
            <p className='pl-2'>(122)</p>

          </div>
          <p className='mt-5 text-3xl font-medium'>{currency}{productData.price}</p>
          <p className='mt-5 text-gray-500 md:w-4/5'>{productData.description}</p>
          <div className='flex flex-col gap-4 my-8'>
            <p>Select Size</p>
            <div className='flex gap-2'>
              {productData.sizes.map((item, index) => (
                <button onClick={() => setSize(item)} className={`border py-2 px-4 bg-gray-100 ${item === size ? 'border-orange-500' : ''}`} key={index}>{item}</button>
              ))}
            </div>
          </div>
          <div className='flex gap-3'>
            <button type='button' onClick={() => addToCart(productData._id, size)} className='bg-black text-white px-8 py-3 text-sm active:bg-gray-700'>ADD TO CART</button>
            {customizationEnabled && (
              <button type='button' onClick={(e) => { e.preventDefault(); setShowCustomizer(true) }} className='border border-black px-6 py-3 text-sm'>Customize Product</button>
            )}
          </div>
          <hr className='mt-8 sm:w-4/5' />
          <div className='text-sm text-gray-500 mt-5 flex flex-col gap-1'>
            <p>100% Original product.</p>
            <p>Cash on delivery is available on this product.</p>
            <p>Easy return and exchange policy within 7 days. </p>
          </div>

          {/* Popularity Stats */}
          <div className='flex flex-wrap gap-3 mt-5'>
            <div className='flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-sm font-medium text-blue-700'>
              <span className='text-base'>👀</span>
              <span>{(productData.totalViews || 0).toLocaleString()} people viewed this product</span>
            </div>
            <div className='flex items-center gap-2 px-4 py-2 rounded-full bg-green-50 border border-green-100 text-sm font-medium text-green-700'>
              <span className='text-base'>🛒</span>
              <span>{(productData.totalPurchases || 0).toLocaleString()} people purchased this product</span>
            </div>
          </div>

        </div>

      </div>

      {/*description and review */}
      <div className='mt-20'>
        <div className='flex'>
          <b className='border px-5 py-3 text-sm'>Description</b>
          <p className='border px-5 py-3 text-sm'>Reviews (122)</p>

        </div>
        <div className='flex flex-col gap-4 border px-6 py-6 text-sm text-gray-500'>
          <p>E-commerce, or electronic commerce, is the process of buying and selling goods and services online through the internet. It eliminates the need for physical stores by allowing businesses and customers to connect on digital platforms, making shopping more convenient and accessible anytime, anywhere. E-commerce covers a wide range of models such as Business-to-Consumer (B2C), Business-to-Business (B2B), Consumer-to-Consumer (C2C), and Consumer-to-Business (C2B).</p>
          <p>With features like online payment systems, product catalogs, order tracking, and digital marketing, it has transformed the way people trade and interact with businesses.The growth of e-commerce is driven by its convenience, global reach, wider product availability, and secure transactions, making it an essential part of todayâ€™s economy.</p>
        </div>

      </div>

      {/* Customization Modal */}
      {showCustomizer && (
        <div className='fixed inset-0 bg-black/60 backdrop-blur-sm z-50 overflow-y-auto'>
          <div className='min-h-full flex items-start justify-center p-4 py-8'>
            <div className='bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto' style={{ boxShadow: '0 25px 60px rgba(0,0,0,0.3)' }}>
              <div className='sticky top-0 z-10 rounded-t-2xl px-6 py-4 flex justify-between items-center' style={{ background: 'linear-gradient(135deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%)' }}>
                <div className='flex items-center gap-3'>
                  <div className='w-8 h-8 rounded-full bg-white/20 flex items-center justify-center'>
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536M9 11l6-6 3 3-9 9H9v-3z" /></svg>
                  </div>
                  <h3 className='text-white font-semibold text-lg tracking-wide'>Customize Product</h3>
                </div>
                <button type='button' onClick={() => setShowCustomizer(false)} className='w-8 h-8 rounded-full bg-white/10 hover:bg-white/25 transition-colors flex items-center justify-center text-white'>
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <div className='p-6 grid md:grid-cols-2 gap-6'>
                <div className='space-y-5'>
                  <div>
                    <p className='text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2'>Mode</p>
                    <div className='inline-flex rounded-xl border border-gray-200 overflow-hidden p-1 bg-gray-50'>
                      <button
                        type='button'
                        onClick={() => {
                          setCustomizeMode('manual')
                          setDesignUrl('')
                        }}
                        className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${customizeMode === 'manual' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                      >
                        ✏️ Manual
                      </button>
                      <button
                        type='button'
                        onClick={() => {
                          setCustomizeMode('ai')
                          // optional: keep manual text/pattern as-is so user can return back
                        }}
                        className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${customizeMode === 'ai' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                      >
                        ✨ AI Prompt
                      </button>
                    </div>
                  </div>

                  {customizeMode === 'manual' && Array.isArray(productData?.sizes) && productData.sizes.length > 0 && (
                    <div>
                      <p className='text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2'>Size</p>
                      <div className='flex gap-2 flex-wrap'>
                        {productData.sizes.map((s) => (
                          <button type='button' key={s} onClick={() => setSize(s)} className={`px-4 py-1.5 rounded-lg text-sm font-medium border-2 transition-all duration-150 ${size === s ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-600 hover:border-gray-400'}`}>{s}</button>
                        ))}
                      </div>
                    </div>
                  )}
                  {customizeMode === 'manual' && colors.length > 0 && (
                    <div>
                      <p className='text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2'>Color</p>
                      <div className='flex gap-2 flex-wrap'>
                        {colors.map((c) => (
                          <button type='button' key={c} onClick={() => setCustomColor(c)} className={`px-4 py-1.5 rounded-lg text-sm font-medium border-2 transition-all duration-150 capitalize ${customColor === c ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-600 hover:border-gray-400'}`}>{c}</button>
                        ))}
                      </div>
                    </div>
                  )}
                  {customizeMode === 'manual' && patterns.length > 0 && (
                    <div>
                      <p className='text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2'>Pattern / Style</p>
                      <div className='flex gap-2 flex-wrap'>
                        {patterns.map((p) => (
                          <button type='button' key={p} onClick={() => setCustomPattern(p)} className={`px-4 py-1.5 rounded-lg text-sm font-medium border-2 transition-all duration-150 ${customPattern === p ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-600 hover:border-gray-400'}`}>{p}</button>
                        ))}
                      </div>
                    </div>
                  )}
                  {customizeMode === 'manual' && maxTextLength > 0 && (
                    <div className='rounded-xl border border-gray-200 p-4 bg-gray-50/60'>
                      <p className='text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2'>Custom Text <span className='normal-case font-normal text-gray-400'>(max {maxTextLength} chars)</span></p>
                      <input value={customText} maxLength={maxTextLength} onChange={(e) => setCustomText(e.target.value)} className='w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400 transition' placeholder='Name, quote, etc.' />
                      {customText && (
                        <div className='mt-2 grid grid-cols-2 gap-3'>
                          <div>
                            <p className='text-xs text-gray-500 mb-1'>Text size</p>
                            <input
                              type='range'
                              min={12}
                              max={48}
                              value={customTextSize}
                              onChange={(e) => setCustomTextSize(Number(e.target.value))}
                              className='w-full accent-indigo-600'
                            />
                            <div className='text-[11px] text-indigo-600 font-medium'>Size: {customTextSize}px</div>
                          </div>
                          <div>
                            <p className='text-xs text-gray-500 mb-1'>Reset position</p>
                            <button
                              type='button'
                              onClick={() => { setCustomTextX(50); setCustomTextY(50) }}
                              className='w-full border border-gray-300 rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-gray-100 transition'
                            >
                              ⊕ Center
                            </button>
                            <div className='text-[11px] text-gray-400 mt-1'>Drag text in preview to move</div>
                          </div>
                        </div>
                      )}
                      {customText && (
                        <div className='mt-3'>
                          <p className='text-xs text-gray-500 mb-2'>Font style</p>
                          <div className='flex gap-2 flex-wrap text-xs'>
                            {[{ id: 'default', label: 'Default', className: '' }, { id: 'serif', label: 'Serif', className: 'font-serif' }, { id: 'mono', label: 'Mono', className: 'font-mono' }, { id: 'script', label: 'Script', className: 'italic' }].map(f => (
                              <button
                                key={f.id}
                                type='button'
                                onClick={() => setCustomTextFont(f.id)}
                                className={`px-3 py-1 rounded-lg border-2 transition-all duration-150 ${customTextFont === f.id ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'}` + (f.className ? ` ${f.className}` : '')}
                              >
                                {f.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      {customText && (
                        <div className='mt-3'>
                          <p className='text-xs text-gray-500 mb-2'>Text color</p>
                          <div className='flex gap-2 flex-wrap'>
                            {['#111827', '#ffffff', '#ef4444', '#22c55e', '#3b82f6', '#f59e0b', '#a855f7', '#ec4899'].map((c) => (
                              <button
                                key={c}
                                type='button'
                                onClick={() => setCustomTextColor(c)}
                                className={`w-8 h-8 rounded-full transition-all duration-150 ${customTextColor === c ? 'ring-2 ring-offset-2 ring-indigo-600 scale-110' : 'ring-1 ring-gray-300 hover:scale-105'}`}
                                style={{ backgroundColor: c }}
                                title={c}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  {customizeMode === 'manual' && allowImage && (
                    <div className='rounded-xl border border-gray-200 p-4 bg-gray-50/60'>
                      <p className='text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3'>Reference Image <span className='normal-case font-normal'>(PNG/JPG, up to 5MB)</span></p>
                      <label className='flex items-center gap-2 cursor-pointer'>
                        <span className='inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border-2 border-dashed border-gray-300 bg-white text-sm font-medium text-gray-600 hover:border-indigo-400 hover:text-indigo-600 transition-all'>
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4-4 4 4 4-8 4 4" /></svg>
                          Upload Image
                        </span>
                        <input type='file' accept='image/png,image/jpeg' className='hidden' onChange={(e) => onUpload(e.target.files[0])} />
                      </label>
                      {uploading && <p className='text-xs text-indigo-500 mt-2 flex items-center gap-1'><span className='inline-block w-3 h-3 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin'></span>Uploading…</p>}
                      {customImageUrl && (
                        <div className='mt-3 grid gap-2'>
                          <div className='flex items-center justify-between'>
                            <p className='text-xs font-semibold text-gray-500 uppercase tracking-wider'>Image Size</p>
                            <div className='flex gap-2'>
                              <button
                                type='button'
                                className='text-xs border border-gray-300 rounded-lg px-3 py-1 hover:bg-gray-100 transition'
                                onClick={() => {
                                  setCustomImageX(50)
                                  setCustomImageY(50)
                                  setCustomImageScale(1)
                                  setCustomImageRotate(0)
                                }}
                              >
                                Reset
                              </button>
                              <button
                                type='button'
                                className='text-xs border border-red-300 text-red-500 rounded-lg px-3 py-1 hover:bg-red-50 transition'
                                onClick={() => {
                                  setCustomImageUrl('')
                                  setCustomImageX(50)
                                  setCustomImageY(50)
                                  setCustomImageScale(1)
                                  setCustomImageRotate(0)
                                }}
                              >
                                Remove Image
                              </button>
                            </div>
                          </div>
                          <input
                            type='range'
                            min='0.2'
                            max='2.5'
                            step='0.05'
                            value={customImageScale}
                            onChange={(e) => setCustomImageScale(Number(e.target.value))}
                            className='w-full accent-indigo-600'
                          />
                          <div className='grid gap-1'>
                            <p className='text-xs text-gray-500'>Rotate</p>
                            <input
                              type='range'
                              min='-180'
                              max='180'
                              step='1'
                              value={customImageRotate}
                              onChange={(e) => setCustomImageRotate(Number(e.target.value))}
                              className='w-full accent-indigo-600'
                            />
                          </div>
                          <p className='text-xs text-gray-400'>💡 Drag image in preview to reposition. Use sliders to resize &amp; rotate.</p>
                        </div>
                      )}
                    </div>
                  )}

                  {customizeMode === 'ai' && (
                    <div className='rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-purple-50 p-4'>
                      <p className='text-xs font-semibold uppercase tracking-widest text-indigo-400 mb-2'>✨ Generate Design (AI)</p>
                      <textarea
                        value={designPrompt}
                        onChange={(e) => setDesignPrompt(e.target.value)}
                        className='w-full border border-indigo-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400 min-h-[80px] resize-none transition'
                        placeholder='Describe the design (e.g., floral mandala, minimal stripes, name + icon, etc.)'
                      />
                      <div className='flex gap-2 mt-2'>
                        <button
                          type='button'
                          disabled={generatingDesign || !designPrompt.trim()}
                          onClick={async () => {
                            if (!token) {
                              toast.error('Please login to generate a design')
                              return
                            }
                            try {
                              setGeneratingDesign(true)
                              const res = await axios.post(
                                backendUrl + '/api/ai/generate-design',
                                {
                                  prompt: designPrompt,
                                  productName: productData?.name,
                                  color: customColor
                                },
                                { headers: { token } }
                              )
                              if (res?.data?.success && res.data.url) {
                                setDesignUrl(res.data.url)
                                toast.success('Design generated')
                              } else {
                                toast.error(res?.data?.message || 'Failed to generate design')
                              }
                            } catch (err) {
                              console.error(err)
                              toast.error(err?.response?.data?.message || err.message)
                            } finally {
                              setGeneratingDesign(false)
                            }
                          }}
                          className='flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-semibold text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90'
                          style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}
                        >
                          {generatingDesign ? <><span className='inline-block w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin'></span>Generating…</> : '✨ Generate'}
                        </button>
                        {designUrl && (
                          <button
                            type='button'
                            onClick={() => setDesignUrl('')}
                            className='px-4 py-2 rounded-xl border border-gray-300 text-sm text-gray-600 hover:bg-gray-100 transition'
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                {/* Preview */}
                <div className='flex flex-col gap-3 sticky top-6 self-start'>
                  <p className='text-xs font-semibold uppercase tracking-widest text-gray-400'>Live Preview</p>
                  <div className='rounded-2xl border-2 border-gray-100 bg-gradient-to-br from-gray-50 to-gray-100 p-3 flex items-center justify-center min-h-[220px]' style={{ boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.06)' }}>
                    <div className='relative w-full h-48 flex items-center justify-center bg-white rounded-xl overflow-hidden' style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                      {/* Base product image */}
                      <div className='relative w-full h-full'>
                        <img src={image} alt='' className='w-full h-full object-contain' />
                        {/* Color tint overlay */}
                        {customColor && maskUrl ? (
                          <div
                            className='absolute inset-0 pointer-events-none'
                            style={{
                              backgroundColor: customColor,
                              opacity: 0.85,
                              WebkitMaskImage: `url(${maskUrl})`,
                              maskImage: `url(${maskUrl})`,
                              WebkitMaskRepeat: 'no-repeat',
                              maskRepeat: 'no-repeat',
                              WebkitMaskPosition: 'center',
                              maskPosition: 'center',
                              WebkitMaskSize: 'contain',
                              maskSize: 'contain'
                            }}
                          />
                        ) : customColor ? (
                          <div
                            className='absolute inset-0 mix-blend-multiply pointer-events-none'
                            style={{ backgroundColor: customColor, opacity: 0.6 }}
                          />
                        ) : null}

                        {/* AI generated design overlay */}
                        {designUrl && (
                          <img
                            src={designUrl}
                            alt='Design'
                            className='absolute inset-0 w-full h-full object-contain pointer-events-none'
                            style={{ opacity: 0.95 }}
                          />
                        )}
                      </div>
                      {/* Reference image overlay */}
                      {customizeMode === 'manual' && customImageUrl && (() => {
                        const basePx = 120
                        const sizePx = basePx * (Number(customImageScale) || 1)
                        return (
                          <div
                            className='absolute select-none touch-none'
                            style={{
                              left: `${customImageX}%`,
                              top: `${customImageY}%`,
                              width: `${sizePx}px`,
                              height: `${sizePx}px`,
                              transform: `translate(-50%, -50%) rotate(${customImageRotate}deg)`,
                              transformOrigin: 'center center'
                            }}
                            onPointerDown={(e) => {
                              const el = e.currentTarget
                              const parent = el.parentElement
                              if (!parent) return
                              e.preventDefault()
                              el.setPointerCapture?.(e.pointerId)

                              const rect = parent.getBoundingClientRect()
                              const startX = e.clientX
                              const startY = e.clientY
                              const startPX = customImageX
                              const startPY = customImageY

                              const onMove = (ev) => {
                                const dx = ev.clientX - startX
                                const dy = ev.clientY - startY
                                const nextX = startPX + (dx / rect.width) * 100
                                const nextY = startPY + (dy / rect.height) * 100
                                const clamped = clampCenterPercent(nextX, nextY, rect, sizePx)
                                setCustomImageX(clamped.x)
                                setCustomImageY(clamped.y)
                              }
                              const onUp = () => {
                                window.removeEventListener('pointermove', onMove)
                                window.removeEventListener('pointerup', onUp)
                              }
                              window.addEventListener('pointermove', onMove)
                              window.addEventListener('pointerup', onUp)
                            }}
                          >
                            <div className='relative w-full h-full'>
                              <img
                                src={customImageUrl}
                                alt='Reference'
                                className='w-full h-full object-contain rounded-md border bg-white'
                                draggable={false}
                              />
                              <div
                                className='absolute -bottom-2 -right-2 w-5 h-5 rounded-full bg-indigo-600 border-2 border-white cursor-nwse-resize shadow'
                                onPointerDown={(e) => {
                                  e.stopPropagation()
                                  const el = e.currentTarget
                                  const container = el.closest('.relative.w-full.h-48')
                                  const previewRect = container?.getBoundingClientRect()
                                  if (!previewRect) return
                                  e.preventDefault()
                                  el.setPointerCapture?.(e.pointerId)

                                  const startX = e.clientX
                                  const startScale = Number(customImageScale) || 1
                                  const startSize = basePx * startScale

                                  const onMove = (ev) => {
                                    const dx = ev.clientX - startX
                                    const nextSize = startSize + dx
                                    const nextScale = clamp(nextSize / basePx, 0.2, 2.5)
                                    setCustomImageScale(nextScale)
                                    const sizeNow = basePx * nextScale
                                    const clamped = clampCenterPercent(customImageX, customImageY, previewRect, sizeNow)
                                    setCustomImageX(clamped.x)
                                    setCustomImageY(clamped.y)
                                  }
                                  const onUp = () => {
                                    window.removeEventListener('pointermove', onMove)
                                    window.removeEventListener('pointerup', onUp)
                                  }
                                  window.addEventListener('pointermove', onMove)
                                  window.addEventListener('pointerup', onUp)
                                }}
                              />
                            </div>
                          </div>
                        )
                      })()}
                      {/* Custom text overlay */}
                      {customizeMode === 'manual' && customText && (
                        <div
                          className={'absolute font-semibold text-center px-2 select-none cursor-move' + (customTextFont === 'serif' ? ' font-serif' : customTextFont === 'mono' ? ' font-mono' : '')}
                          style={{
                            left: `${customTextX}%`,
                            top: `${customTextY}%`,
                            transform: 'translate(-50%, -50%)',
                            fontSize: `${customTextSize}px`,
                            color: customTextColor,
                            lineHeight: 1.1,
                            maxWidth: '90%'
                          }}
                          onPointerDown={(e) => {
                            // Drag inside the preview container
                            const el = e.currentTarget
                            const parent = el.parentElement
                            if (!parent) return
                            e.preventDefault()
                            const rect = parent.getBoundingClientRect()
                            const startX = e.clientX
                            const startY = e.clientY
                            const startPX = customTextX
                            const startPY = customTextY

                            const onMove = (ev) => {
                              const dx = ev.clientX - startX
                              const dy = ev.clientY - startY
                              const nextX = startPX + (dx / rect.width) * 100
                              const nextY = startPY + (dy / rect.height) * 100
                              setCustomTextX(clamp(nextX, 0, 100))
                              setCustomTextY(clamp(nextY, 0, 100))
                            }
                            const onUp = () => {
                              window.removeEventListener('pointermove', onMove)
                              window.removeEventListener('pointerup', onUp)
                            }
                            window.addEventListener('pointermove', onMove)
                            window.addEventListener('pointerup', onUp)
                          }}
                        >
                          {customText}
                        </div>
                      )}
                    </div>
                  </div>
                  <p className='text-xs text-gray-400 text-center'>Drag elements in the preview to reposition</p>
                </div>
              </div>
              <div className='px-6 pb-6'>
                <div className='h-px bg-gray-100 mb-4' />
                <button type='button' disabled={!size} onClick={handleAddToCart} className='w-full py-3 rounded-xl text-white font-semibold text-sm tracking-wide transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 active:scale-[0.98]' style={{ background: 'linear-gradient(135deg,#1a1a2e 0%,#0f3460 100%)' }}>{!size ? '⚠ Select a size first' : '🛒 Add Customized to Cart'}</button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  ) : <div className='opacity-0'></div>
}

export default Product