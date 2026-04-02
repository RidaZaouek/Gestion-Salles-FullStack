import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    // 1. Récupérer le token du localStorage (sous la forme d'un objet JSON)
    const stored = localStorage.getItem('currentUser');
    const token = stored ? JSON.parse(stored).token : null;

    // 2. Si le token existe, on clone la requête pour ajouter le Header Authorization
    if (token) {
        const authReq = req.clone({
            setHeaders: {
                Authorization: `Bearer ${token}`
            }
        });
        return next(authReq);
    }

    // 3. Sinon, on laisse passer la requête telle quelle
    return next(req);
};