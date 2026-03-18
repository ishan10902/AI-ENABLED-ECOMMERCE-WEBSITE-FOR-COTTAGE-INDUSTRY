import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from '../components/Title';
import binicon from '../assets/bin_icon.png'
import CartTotal from '../components/CartTotal';
import { toast } from 'react-toastify'

const Cart = () => {

  const { products, currency, cartItems, updateQuantity, navigate } = useContext(ShopContext);

  const [cartData, setCartData] = useState([]);

  const isCartEmpty = cartData.length === 0

  useEffect(() => {


    if (products.length > 0) {
      const tempData = [];
      for (const items in cartItems) {
        for (const item in cartItems[items]) {
          if (cartItems[items][item] > 0) {
            const parts = String(item).split('|')
            const baseSize = parts[0]
            const meta = parts.slice(1)
            const metaMap = {}
            meta.forEach(m => {
              const idx = m.indexOf(':')
              if (idx > 0) {
                const k = m.slice(0, idx)
                const v = m.slice(idx + 1)
                metaMap[k] = v
              }
            })
            let textDecoded
            if (metaMap['t']) {
              try {
                textDecoded = decodeURIComponent(escape(atob(metaMap['t'])))
              } catch (e) {
                textDecoded = undefined
              }
            }
            const textX = metaMap['tx'] !== undefined ? Number(metaMap['tx']) : undefined
            const textY = metaMap['ty'] !== undefined ? Number(metaMap['ty']) : undefined
            const textSize = metaMap['ts'] !== undefined ? Number(metaMap['ts']) : undefined
            let textColor
            if (metaMap['tc']) {
              try {
                textColor = decodeURIComponent(metaMap['tc'])
              } catch (e) {
                textColor = metaMap['tc']
              }
            }
            let fontStyle
            if (metaMap['tf']) {
              try {
                fontStyle = decodeURIComponent(metaMap['tf'])
              } catch (e) {
                fontStyle = metaMap['tf']
              }
            }
            let designUrl
            if (metaMap['d']) {
              try {
                designUrl = decodeURIComponent(metaMap['d'])
              } catch (e) {
                designUrl = metaMap['d']
              }
            }
            const imageX = metaMap['ix'] !== undefined ? Number(metaMap['ix']) : undefined
            const imageY = metaMap['iy'] !== undefined ? Number(metaMap['iy']) : undefined
            const imageScale = metaMap['is'] !== undefined ? (Number(metaMap['is']) / 100) : undefined
            const imageRotate = metaMap['ir'] !== undefined ? Number(metaMap['ir']) : undefined
            tempData.push({
              _id: items,
              size: item,
              baseSize,
              customization: {
                color: metaMap['c'],
                pattern: metaMap['p'],
                text: textDecoded,
                textX: Number.isFinite(textX) ? textX : undefined,
                textY: Number.isFinite(textY) ? textY : undefined,
                textSize: Number.isFinite(textSize) ? textSize : undefined,
                textColor,
                fontStyle,
                designUrl,
                imageUrl: metaMap['i'],
                imageX: Number.isFinite(imageX) ? imageX : undefined,
                imageY: Number.isFinite(imageY) ? imageY : undefined,
                imageScale: Number.isFinite(imageScale) ? imageScale : undefined,
                imageRotate: Number.isFinite(imageRotate) ? imageRotate : undefined
              },
              quantity: cartItems[items][item]
            })
          }
        }
      }

      setCartData(tempData.reverse());

    }


  }, [cartItems, products])
  return (
    <div className='border-t pt-14'>
      <div className='text-2xl mb-3'>
        <Title text1={'YOURS'} text2={'CART'} />

      </div>
      <div>
        {
          cartData.map((item, index) => {
            const productData = products.find((product) => product._id === item._id);

            if (!productData) {
              return (
                <div key={`${item._id}-${item.size}`} className='py-4 border-t border-b text-gray-700 grid grid-cols-[4fr_0.5fr_0.5fr] sm:grid-cols-[4fr_2fr_0.5fr] items-center gap-4'>
                  <div className='flex items-start gap-6'>
                    <div className='w-16 sm:w-20 h-16 sm:h-20 bg-slate-100' />
                    <div>
                      <p className='text-xs sm:text-lg font-medium'>Product unavailable</p>
                      <div className='flex items-center gap-5 mt-2'>
                        <p className='px-2 sm:px-3 sm:py-1 border bg-slate-50'>{item.baseSize}</p>
                      </div>
                    </div>
                  </div>
                  <input disabled className='border max-w-10 sm:max-w-20 px-1 sm:px-2 py-1 opacity-50' type="number" min={1} defaultValue={item.quantity} />
                  <img onClick={() => updateQuantity(item._id, item.size, 0)} className='w-4 mr-4 sm:w-5 cursor-pointer' src={binicon} alt="" />
                </div>
              )
            }

            return (
              <div key={`${item._id}-${item.size}`} className='py-4 border-t border-b text-gray-700 grid grid-cols-[4fr_0.5fr_0.5fr] sm:grid-cols-[4fr_2fr_0.5fr] items-center gap-4'>
                <div className='flex items-start gap-6'>
                  <div className='relative w-16 sm:w-20 h-16 sm:h-20 flex-shrink-0'>
                    <img className='absolute inset-0 w-full h-full object-contain' src={productData.image[0]} alt="" />
                    {item.customization?.color && (productData?.customization?.maskUrl ? (
                      <div
                        className='absolute inset-0 pointer-events-none'
                        style={{
                          backgroundColor: item.customization.color,
                          opacity: 0.85,
                          WebkitMaskImage: `url(${productData.customization.maskUrl})`,
                          maskImage: `url(${productData.customization.maskUrl})`,
                          WebkitMaskRepeat: 'no-repeat',
                          maskRepeat: 'no-repeat',
                          WebkitMaskPosition: 'center',
                          maskPosition: 'center',
                          WebkitMaskSize: 'contain',
                          maskSize: 'contain'
                        }}
                      />
                    ) : (
                      <div
                        className='absolute inset-0 mix-blend-multiply pointer-events-none'
                        style={{ backgroundColor: item.customization.color, opacity: 0.6 }}
                      />
                    ))}
                    {item.customization?.imageUrl && (() => {
                      // Product preview: 120px base inside h-48 (192px) container = 62.5% ratio
                      // Cart thumbnail: 64px mobile / 80px sm → use 35px base to keep same visual ratio
                      const cartBase = 35
                      const scale = typeof item.customization.imageScale === 'number' ? item.customization.imageScale : 1
                      const sizePx = Math.min(cartBase * scale, 72) // never overflow the thumbnail
                      return (
                        <img
                          src={item.customization.imageUrl}
                          alt='Uploaded'
                          className='absolute pointer-events-none object-contain'
                          style={{
                            left: `${typeof item.customization.imageX === 'number' ? item.customization.imageX : 50}%`,
                            top: `${typeof item.customization.imageY === 'number' ? item.customization.imageY : 50}%`,
                            width: `${sizePx}px`,
                            height: `${sizePx}px`,
                            transform: `translate(-50%, -50%) rotate(${typeof item.customization.imageRotate === 'number' ? item.customization.imageRotate : 0}deg)`,
                            transformOrigin: 'center center',
                            opacity: 0.95
                          }}
                        />
                      )
                    })()}
                    {item.customization?.text && (() => {
                      // Preview container is h-48 = 192px tall.
                      // Cart thumbnail is sm:h-20 = 80px tall.
                      // Scale font size down proportionally so it looks the same as in preview.
                      const PREVIEW_HEIGHT = 192
                      const THUMB_HEIGHT = 80
                      const scale = THUMB_HEIGHT / PREVIEW_HEIGHT
                      const rawSize = typeof item.customization.textSize === 'number' ? item.customization.textSize : 14
                      const scaledSize = Math.max(6, Math.round(rawSize * scale))
                      return (
                        <div
                          className={`absolute font-semibold text-center px-1 ${item.customization.fontStyle === 'serif' ? 'font-serif' : item.customization.fontStyle === 'mono' ? 'font-mono' : ''}`}
                          style={{
                            left: `${typeof item.customization.textX === 'number' ? item.customization.textX : 50}%`,
                            top: `${typeof item.customization.textY === 'number' ? item.customization.textY : 50}%`,
                            transform: 'translate(-50%, -50%)',
                            fontSize: `${scaledSize}px`,
                            color: item.customization.textColor || '#111827',
                            lineHeight: 1.1,
                            maxWidth: '90%',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden'
                          }}
                        >
                          {item.customization.text}
                        </div>
                      )
                    })()}
                    {item.customization?.designUrl && (
                      <img
                        src={item.customization.designUrl}
                        alt='Design'
                        className='absolute inset-0 w-full h-full object-contain pointer-events-none'
                        style={{ opacity: 0.95 }}
                      />
                    )}
                  </div>
                  <div>
                    <p className='text-xs sm:text-lg font-medium'>{productData.name}</p>
                    <div className='flex items-center gap-5 mt-2'>
                      <p>{currency}{productData.price}</p>
                      <p className='px-2 sm:px-3 sm:py-1 border bg-slate-50'>{item.baseSize}</p>
                      {item.customization && (item.customization.color || item.customization.pattern || item.customization.text || item.customization.imageUrl) && (
                        <div className='text-xs text-gray-600 space-y-0.5'>
                          {item.customization.color && <div>Color: {item.customization.color}</div>}
                          {item.customization.pattern && <div>Pattern: {item.customization.pattern}</div>}
                          {item.customization.text && <div>Text: {item.customization.text}</div>}
                          {item.customization.imageUrl && <div>Image: <a className='underline' href={item.customization.imageUrl} target='_blank' rel='noreferrer'>view</a></div>}
                        </div>
                      )}

                    </div>
                  </div>
                </div>
                <input onChange={(e) => e.target.value === '' || e.target.value === '0' ? null : updateQuantity(item._id, item.size, Number(e.target.value))} className='border max-w-10 sm:max-w-20 px-1 sm:px-2 py-1' type="number" min={1} defaultValue={item.quantity} />
                <img onClick={() => updateQuantity(item._id, item.size, 0)} className='w-4 mr-4 sm:w-5 cursor-pointer' src={binicon} alt="" />
              </div>
            )
          })
        }
      </div>
      <div className='flex justify-end my-20'>
        <div className='w-full sm:w-[450px]'>
          <CartTotal />

          <div className='w-full text-end'>
            <button
              disabled={isCartEmpty}
              onClick={() => {
                if (isCartEmpty) {
                  toast.error('Your cart is empty')
                  return
                }
                navigate('/place-order')
              }}
              className={`text-sm my-8 px-8 py-3 ${isCartEmpty ? 'bg-gray-300 text-gray-600 cursor-not-allowed' : 'bg-black text-white'}`}
            >
              PROCEED TO CHECKOUT
            </button>

          </div>

        </div>

      </div>


    </div>
  )
}

export default Cart
