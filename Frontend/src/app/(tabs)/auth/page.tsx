'use client'

import { useState } from 'react'
import LoginModal  from '../../../components/Auth/LoginModal' // Corrected import path

export default function AuthPage() {
  // State to control the visibility of the modal
  const [isModalOpen, setIsModalOpen] = useState(true) // Set to true to show by default, or false to show on button click

  const handleCloseModal = () => {
    setIsModalOpen(false)
    // You might want to redirect the user or perform other actions after the modal closes
    // For example: router.push('/dashboard');
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-dark-900">
      {/* This is the content of your actual /auth page */}
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Authentication Page</h1>
      
      {/* Example button to open the modal if it's not open by default */}
      {!isModalOpen && (
        <button 
          onClick={() => setIsModalOpen(true)} 
          className="ml-4 px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600 transition-colors"
        >
          Open Login/Register
        </button>
      )}

      {/* Render the LoginRegisterModal component */}
      <LoginModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        initialMode="login" // You can set 'login' or 'register' as the initial mode
      />
    </div>
  )
}