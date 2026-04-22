const SESSION_KEY = 'dp_session'

/** Aktif oturum var mı? (sessionStorage — tarayıcı kapatılınca sıfırlanır) */
export const isAuthenticated = () => sessionStorage.getItem(SESSION_KEY) === 'true'

/** Giriş yapıldığında çağır */
export const login = () => sessionStorage.setItem(SESSION_KEY, 'true')

/** Çıkış yapıldığında çağır */
export const logout = () => sessionStorage.removeItem(SESSION_KEY)
