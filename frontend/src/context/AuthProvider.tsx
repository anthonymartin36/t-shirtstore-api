import React, { createContext, useContext, useState } from 'react'

type AuthContextType = {
    customerId: number | null
    refreshAuth: () => void
    clearAuth: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

function decodeCustomerIdFromToken(): number | null {
    try {
        const token = localStorage.getItem('auth_token')
        if (!token) return null
        const payload = JSON.parse(atob(token.split('.')[1]))
        return payload.sub ? parseInt(payload.sub, 10) : null
    } catch {
        return null
    }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [customerId, setCustomerId] = useState<number | null>(decodeCustomerIdFromToken)

    const refreshAuth = () => setCustomerId(decodeCustomerIdFromToken())

    const clearAuth = () => setCustomerId(null)

    return (
        <AuthContext.Provider value={{ customerId, refreshAuth, clearAuth }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}
