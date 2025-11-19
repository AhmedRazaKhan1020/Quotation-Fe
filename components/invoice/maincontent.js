'use client'

import { ChevronRight, CheckCircle2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { CustomerDetailsForm } from '../../components/forms/customer'
import { OrderSourcesForm } from '../../components/forms/order'
import { ProductForm } from '../../components/forms/addProduct'
import { PriceSummary } from '../../components/forms/price'
import { invoiceAPI } from '../../lib/api'
import { toast } from 'react-hot-toast'

export function MainContent({
  onCustomerUpdate,
  productsList,
  setProductsList,
  onPriceUpdate,
}) {
  const [activeTab, setActiveTab] = useState('customer')
  const [completedTabs, setCompletedTabs] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const customerRef = useRef()
  const orderRef = useRef()
  const productRef = useRef()
  const priceRef = useRef()

  const goNext = async () => {
    if (activeTab === 'customer') {
      const isValid = await customerRef.current?.validateForm()
      if (!isValid) return
      setCompletedTabs((prev) => [...new Set([...prev, 'customer'])])
      setActiveTab('order')
      return
    }

    if (activeTab === 'order') {
      const isValid = await orderRef.current?.validateForm()
      if (!isValid) return

      const orderValues = orderRef.current.getFormValues()
      onPriceUpdate((prev) => ({ ...prev, ...orderValues }))

      setCompletedTabs((prev) => [...new Set([...prev, 'order'])])
      setActiveTab('product')
      return
    }

    if (activeTab === 'product') {
      // console.log('=== Before Product Validation ===')
      // console.log('productsList from MainContent:', productsList)
      // console.log('productsList length:', productsList.length)
      // console.log('productRef.current:', productRef.current)
      // console.log(
      //   'productRef.current?.validateForm:',
      //   productRef.current?.validateForm
      // )

      if (!productRef.current) {
        console.error('ERROR: productRef.current is null!')
        return
      }

      if (!productRef.current.validateForm) {
        console.error('ERROR: validateForm method not found on productRef!')
        return
      }

      const isValid = await productRef.current.validateForm()
      // console.log('Product validation result:', isValid)

      if (!isValid) {
        // console.log('Product validation failed')
        return
      }

      // Small delay to ensure state updates
      await new Promise((resolve) => setTimeout(resolve, 100))

      setCompletedTabs((prev) => [...new Set([...prev, 'product'])])
      setActiveTab('price')
      return
    }

    if (activeTab === 'price') {
      const isValid = await priceRef.current?.validateForm()
      if (!isValid) return
      setCompletedTabs((prev) => [...new Set([...prev, 'price'])])
      await handleSubmitInvoice()
    }
  }

  const handleSubmitInvoice = async () => {
    try {
      setIsSubmitting(true)

      // console.log('🚀 Starting invoice submission...')

      // Validate Customer and Order forms only (Product form is reset after adding products)
      // console.log('📝 Validating customer form...')
      const customerValid = await customerRef.current?.validateForm()
      // console.log('✅ Customer validation result:', customerValid)

      // console.log('📝 Validating order form...')
      const orderValid = await orderRef.current?.validateForm()
      // console.log('✅ Order validation result:', orderValid)

      if (!customerValid) {
        // console.error('❌ Customer form validation FAILED')
        toast.error('Please fill customer details correctly')
        setIsSubmitting(false)
        setActiveTab('customer') // Go back to customer form
        return
      }

      if (!orderValid) {
        toast.error('Please fill order details correctly')
        setIsSubmitting(false)
        setActiveTab('order') // Go back to order form
        return
      }

      // Validate we have products in the list (don't validate the form itself as it's been reset)
      if (!productsList || productsList.length === 0) {
        toast.error('Please add at least one product')
        setIsSubmitting(false)
        setActiveTab('product')
        return
      }

      // Gather all form data
      const customerData = customerRef.current?.getFormValues()
      const orderData = orderRef.current?.getFormValues()

      if (!customerData || !orderData) {
        toast.error('Form data is missing. Please fill all forms.')
        setIsSubmitting(false)
        return
      }

      // Calculate totals from products
      let subtotal = 0
      let totalDiscountApplied = 0
      let totalTaxApplied = 0

      productsList.forEach((product) => {
        const qty = Number(product.quantity)
        const price = Number(product.unitPrice)
        const discount = Number(product.discount || 0)
        const taxPercent = Number(
          String(product.taxApplied || '0').replace('%', '')
        )

        const productTotal = qty * price
        const discountAmount = (productTotal * discount) / 100
        const afterDiscount = productTotal - discountAmount
        const taxAmount = (afterDiscount * taxPercent) / 100

        subtotal += productTotal
        totalDiscountApplied += discountAmount
        totalTaxApplied += taxAmount
      })

      const grandTotal = subtotal - totalDiscountApplied + totalTaxApplied

      // Prepare invoice data for API
      const invoiceData = {
        // Customer Details
        customerName: customerData?.customerName,
        companyName: customerData?.companyName,
        email: customerData?.email,
        phoneNo: customerData?.phone,
        address: {
          city: customerData?.city,
          state: customerData?.state,
          postalCode: customerData?.postalCode,
          fullAddress: `${customerData?.city}, ${customerData?.state}, ${customerData?.postalCode}`,
        },
        devliveryAddress: customerData?.deliveryAddress,
        specialInstructions: customerData?.specialInstruction || '',

        // Order Details
        orderRosurces: orderData?.orderSource,
        OrderDate: orderData?.orderDate,
        issueDate: orderData?.issueDate,
        dueDate: orderData?.dueDate,
        paymentMethod: orderData?.paymentMethod,
        advance: orderData?.advance || '0',
        termsAndConditions: orderData?.termsAndConditions || '',

        // Product Details (using first product for now - API expects single product)
        productName: productsList.map((p) => p.productName).join(', '),
        category: productsList[0]?.category || 'General',
        unitMeasure: productsList[0]?.unitMeasure || '',
        quantity: String(
          productsList.reduce((sum, p) => sum + Number(p.quantity), 0)
        ),
        unitPrice: String(productsList[0]?.unitPrice || 0),
        Discount: productsList[0]?.discount || 0,
        tax: Number(productsList[0]?.taxApplied?.replace('%', '') || 0),

        // Totals
        subTotal: Math.round(subtotal),
        totalDiscountApplied: Math.round(totalDiscountApplied),
        totalTaxApplied: Math.round(totalTaxApplied),
        grandTotal: Math.round(grandTotal),
      }

      // Submit to API
      const response = await invoiceAPI.create(invoiceData)
      // console.log('Invoice created:', response.data, response)

      toast.success('Invoice created successfully!')

      // Reset form or redirect
      // You can add navigation here if needed
      // console.log('Invoice created:', response.data)
    } catch (error) {
      console.error('Error creating invoice:', error)
      toast.error(error.response?.data?.message || 'Failed to create invoice')
    } finally {
      setIsSubmitting(false)
    }
  }

  const tabs = [
    { id: 'customer', label: 'Customer Details', step: 1 },
    { id: 'order', label: 'Order Sources', step: 2 },
    { id: 'product', label: 'Add Product', step: 3 },
    { id: 'price', label: 'Price Summary', step: 4 },
  ]

  return (
    <div className="flex w-full h-full ">

      {/* LEFT MAIN AREA */}
      <div className="flex-1 flex flex-col w-full md:w-[530px] max-w-full">

        {/* Breadcrumb */}
        {/* <div className="p-4 border-b bg-white sticky top-0 z-10 shadow-sm flex items-center gap-2 text-sm">
      <span className="text-gray-500">Invoices</span>
      <ChevronRight size={14} />
      <span className="font-semibold">New Invoice</span>
    </div> */}

        {/* Page Title */}
        <div className="px-4 py-4">
          <h1 className="text-2xl font-bold">New Invoice</h1>
        </div>

        {/* MAIN CARD */}
        <div className=" rounded-2xl pt-6 m-2 bg-[#F9F9F9] w-full md:w-[540px] mx-auto py-5 px-3 shadow-md">

          {/* TABS */}
          <div className="px-2 md:px-4 flex gap-2 overflow-x-auto no-scrollbar pb-2">
            {tabs.map((t, index) => (
              <div key={t.id} className="flex items-center min-w-max">

                <button
                  onClick={() => setActiveTab(t.id)}
                  className={`py-2 px-2 border-2 rounded-3xl text-[10px] whitespace-nowrap transition-all 
                ${activeTab === t.id
                      ? 'border-blue-600 text-blue-600 bg-blue-50 shadow-inner'
                      : completedTabs.includes(t.id)
                        ? 'bg-blue-600 text-white'
                        : 'border-blue-600 text-blue-600'
                    }
              `}
                >
                  {t.label}
                </button>

                {index < tabs.length - 1 && (
                  <div className={`ml-2 h-0.5  w-6  rounded transition-colors duration-300
                ${completedTabs.includes(t.id)
                      ? 'bg-blue-500'
                      : 'bg-gray-300'
                    }
              `} />
                )}
              </div>
            ))}
          </div>

          {/* TAB CONTENT */}
          <div className="flex-1 p-4">

            <div className={`${activeTab === 'customer' ? 'opacity-100' : 'hidden'} transition-opacity duration-300`}>
              <CustomerDetailsForm ref={customerRef} onUpdate={onCustomerUpdate} />
            </div>

            <div className={`${activeTab === 'order' ? 'opacity-100' : 'hidden'} transition-opacity duration-300`}>
              <OrderSourcesForm ref={orderRef} />
            </div>

            <div className={`${activeTab === 'product' ? 'opacity-100' : 'hidden'} transition-opacity duration-300`}>
              <ProductForm ref={productRef} productsList={productsList} setProductsList={setProductsList} />
            </div>

            <div className={`${activeTab === 'price' ? 'opacity-100' : 'hidden'} transition-opacity duration-300`}>
              <PriceSummary ref={priceRef} onUpdate={onPriceUpdate} />
            </div>

          </div>

          {/* Bottom Buttons */}
          <div className="p-6 flex gap-3">
            <button
              onClick={goNext}
              disabled={isSubmitting}
              className="flex-1 w-full bg-blue-600 text-white rounded-lg py-3 font-semibold 
          hover:bg-blue-700 transition-all duration-200 transform hover:scale-105 active:scale-95 
          shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Creating...
                </span>
              ) : activeTab === 'price' ? (
                'Create Invoice'
              ) : (
                'Next Step'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>


  )
}
