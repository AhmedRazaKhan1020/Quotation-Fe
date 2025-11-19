'use client'

import {
  Bell,
  Eye,
  Save,
  FileText,
  Home,
  Users,
  LayoutDashboard,
  Menu,
  X,
} from 'lucide-react'
import { generateInvoiceDOCX } from '../../utils/generateinvoice'
import { useState } from 'react'
import Link from 'next/link'

export function RightSidebar({
  customer = {},
  products = [],
  priceFormData = {},
}) {
  const [showMobileMenu, setShowMobileMenu] = useState(false)

  const name = customer.customerName || 'Thomas Shelby'
  const company = customer.companyName || ''
  const email = customer.email || 'thomasshelby@gmail.com'
  const phone = customer.phone || '+1-0281-856-6521'
  const address = customer.deliveryAddress || '19th Street, Mckinney Walker'
  const city = customer.city || 'Houston'
  const state = customer.state || 'Texas'
  const postal = customer.postalCode || '77002'
  const instruction = customer.specialInstruction || ''

  const terms = priceFormData?.termsAndConditions || 'No terms added.'

  const issueDate = priceFormData?.issueDate || ''
  const dueDate = priceFormData?.dueDate || ''

  const subtotal = priceFormData?.subtotal || '0.00'
  const discountTotal = priceFormData?.totalDiscountApplied || '0.00'
  const taxTotal = priceFormData?.totalTaxApplied || '0.00'
  const grandTotal = priceFormData?.grandTotal || '0.00'

  const navigationLinks = [
    {
      href: '/AdminPages/Dashboard',
      icon: LayoutDashboard,
      label: 'Dashboard',
    },
    { href: '/AdminPages/ClientPage', icon: Users, label: 'Clients' },
    {
      href: '/AdminPages/UserManagment',
      icon: Users,
      label: 'User Management',
    },
  ]

  return (
    <>
      <div className="w-full  px-4 py-3 flex items-center justify-end">

        {/* Mobile Menu Button */}
        <button
          onClick={() => setShowMobileMenu(!showMobileMenu)}
          className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
        >
          {showMobileMenu ? <X size={20} /> : <Menu size={20} />}
        </button>

        {/* Generate Invoice */}
        <button
          onClick={() =>
            generateInvoiceDOCX({
              customer,
              products,
              issueDate,
              dueDate,
              subtotal,
              discountTotal,
              taxTotal,
              grandTotal,
              terms,
            })
          }
          className="px-4 py-2 bg-neutral text-white rounded-lg text-sm flex items-center gap-2 
                 hover:bg-neutral-700 transition-all shadow-md hover:shadow-lg active:scale-95"
        >
          <FileText size={16} />
          <span className="hidden sm:block">Generate Invoice</span>
        </button>
      </div>
      <div className="flex w-full h-full bg-[#F9F9F9] shadow-md pb-180 rounded-xl">

        {/* TOP BAR */}


        {/* MOBILE NAV */}
        {showMobileMenu && (
          <div className="lg:hidden bg-white  shadow-md">
            <div className="p-4 pt-0 space-y-2">
              {navigationLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setShowMobileMenu(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-blue-50"
                >
                  <link.icon size={20} className="text-gray-600" />
                  <span className="font-medium">{link.label}</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/*  MAIN INVOICE PREVIEW  */}
        <div className="p-6 pt-0 ">

          {/*  HEADER  */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6  mb-2 border-b-2 border-blue-600">

            {/* Logo */}
            <div className="hover:scale-105 transition">
              <svg width="40" height="62" viewBox="0 0 50 72" fill="none" xmlns="http://www.w3.org/2000/svg" >
                <path d="M23.4401 72V59.6842C33.4481 59.6842 33.2176 52.7368 32.4288 49.2632H5.93564C0.258526 49.2632 -0.53103 40.3168 0.257458 35.5263H3.57018V31.2632H1.20471V27H4.98945V30.7895H6.88183V25.5789H11.1397V30.7895H14.9244V27.9474H18.2361V24.1579H22.0208V27H25.8055V29.8421H22.0208V34.5789H27.2248V30.7895H31.4827V35.5263H35.7405V26.0526H40.9445V29.8421H44.2562V27H48.9871V31.2632H44.2562V35.5263H48.0409C52.2041 61.6737 33.375 70.7368 23.4401 72Z" fill="#008CFF" /> <path d="M12.1526 21.7895H15.9373V25.5789H12.1526V21.7895Z" fill="#008CFF" /> <path d="M21.6144 19.8947H25.3992V23.6842H21.6144V19.8947Z" fill="#008CFF" /> <path d="M2.69072 18H6.47546V21.7895H2.69072V18Z" fill="#008CFF" /> <path d="M27.2915 17.0526H31.0763V20.8421H27.2915V17.0526Z" fill="#008CFF" /> <path d="M29.1839 22.7368H32.9687V26.5263H29.1839V22.7368Z" fill="#008CFF" /> / <path d="M0.798344 11.3684H4.58309V15.1579H0.798344V11.3684Z" fill="#008CFF" /> <path d="M23.5068 12.3158H27.2915V16.1053H23.5068V12.3158Z" fill="#008CFF" /> <path d="M8.36783 16.1053H12.1526V19.8947H8.36783V16.1053Z" fill="#008CFF" /> <path d="M32.9687 15.1579H36.7534V18.9474H32.9687V15.1579Z" fill="#008CFF" /> <path d="M11.2064 9.47368H14.9911V13.2632H11.2064V9.47368Z" fill="#008CFF" /> <path d="M35.8072 8.52632H39.592V12.3158H35.8072V8.52632Z" fill="#008CFF" /> <path d="M28.2377 1.89474H32.0225V5.68421H28.2377V1.89474Z" fill="#008CFF" /> <path d="M6.47546 0H10.2602V3.78947H6.47546V0Z" fill="#008CFF" /> <path d="M16.8835 14.2105H20.6682V18H16.8835V14.2105Z" fill="#008CFF" /> <path d="M41.4843 13.2632H45.2691V17.0526H41.4843V13.2632Z" fill="#008CFF" /> <path d="M46.2153 18.9474H50V22.7368H46.2153V18.9474Z" fill="#008CFF" /> </svg>
              <p className="text-sm text-gray-700">
                <b className="text-gray-900">Invoice Number:</b>
                <span className="text-blue-600 ml-1 font-semibold">INV-04568-07526</span>
              </p>

              <p className="text-sm text-gray-700">
                <b className="text-gray-900">Issue Date:</b> {priceFormData.issueDate || <i className="text-gray-400">N/A</i>}
              </p>

              <p className="text-sm text-gray-700">
                <b className="text-gray-900">Due Date:</b> {priceFormData.dueDate || <i className="text-gray-400">N/A</i>}
              </p>
            </div>

            {/* Company Info */}
            <div className="text-right p-4 rounded-lg  w-full sm:w-auto mt-4">
              <p className="font-medium text-gray-700">{address}</p>
              <p className="text-gray-600">{city}</p>
              <p className="text-blue-600 font-semibold">{phone}</p>

              <div className="pt-3 mt-3">
                <p className="font-bold text-gray-900">{name}</p>
                {company && <p className="text-gray-700">{company}</p>}
                <p className="text-blue-600 cursor-pointer">{email}</p>
                <p className="text-gray-600">{city}, {state}</p>
                <p className="text-gray-700">{postal}</p>
              </div>
            </div>
          </div>

          {/*  PROJECT DESCRIPTION  */}
          {instruction && (
            <div className="p-4 pt-0">
              <h4 className="font-bold text-gray-800 text-sm">Special Instruction</h4>
              <p className="text-gray-700 text-sm mt-1">{instruction}</p>
            </div>
          )}

          {/*  PRODUCT TABLE  */}
          <div className=" overflow-hidden border-b-2 border-blue-600 mt-0">
            <div className=" p-3 pt-0">
              <h3 className="font-bold text-gray-900 text-sm">Product Details</h3>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className=" text-blue-600 bg-blue-50 border">
                    <th className="p-3">#</th>
                    <th className="p-3">Name</th>
                    <th className="p-3">Quantity</th>
                    <th className="p-3 text-right">Price</th>
                    <th className="p-3 text-right">Discount</th>
                    <th className="p-3 text-right">Tax</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map((product, i) => (
                    <tr key={i} className=" hover:bg-blue-50 text-gray-400">
                      <td className="p-3">{i + 1}</td>
                      <td className="p-3 font-semibold">{product.productName}</td>
                      <td className="p-3">{product.quantity}</td>
                      <td className="p-3 text-right">${product.unitPrice?.toFixed(2)}</td>
                      <td className="p-3 text-right text-red-600">{product.discount}%</td>
                      <td className="p-3 text-right text-green-600">{product.taxApplied}</td>
                    </tr>
                  ))}

                  {products.length === 0 && (
                    <tr>
                      <td colSpan="6" className="p-8 text-center text-gray-400">
                        No products added yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="w-full flex flex-col-2 justify-end gap-3 max-w-md ml-auto space-y-3 ">
              <div>
                <span className="text-gray-700">Subtotal</span><br />
                <span className="text-gray-700">Discount</span><br />
                <span className="text-gray-700">Tax</span><br />
                <span className="text-sm font-bold">Grand Total</span><br />
              </div>
              <div>
                <span className="font-semibold">${subtotal}</span><br />
                <span className="text-red-600">-${discountTotal}</span><br />
                <span className="text-green-600">+${taxTotal}</span><br />
                <span className="text-blue-600 text-sm font-bold"> ${grandTotal}</span>
              </div>
            </div>
          </div>
          {/*  TERMS  */}
          {terms && (
            <div className="p-6  pt-0">
              <h4 className="font-bold mb-2">Terms & Conditions</h4>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{terms}</p>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
