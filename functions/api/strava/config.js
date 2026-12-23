import { json, configured } from "./_util.js";
// Het Client ID is openbaar. Zonder instellingen toont de app geen Strava-knop.
export const onRequestGet = ({ env }) => json(configured(env) ? { client_id: env.STRAVA_CLIENT_ID } : {});
