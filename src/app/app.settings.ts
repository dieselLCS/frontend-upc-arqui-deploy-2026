export class AppSettings {

    // Servidor del backend (descomentar el que se use)
    //public static BASE_URL = 'http://localhost:8091';
    public static BASE_URL = 'https://backend-upc-arqui-deploy-2026-f7sj.onrender.com';

    // /api -> login, seguridad, combos (/util) y módulos de clase
    public static API_ENDPOINT = AppSettings.BASE_URL + '/api';

    // /url -> entidades del grupo 05 (habitacion, reserva, huesped, estancia, pagoServicio)
    public static URL_ENDPOINT = AppSettings.BASE_URL + '/url';

 }
