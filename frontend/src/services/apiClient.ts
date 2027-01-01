import { create } from 'axios';

export default create({
  baseURL: '/api',
  timeout: 10_000,
  responseType: 'json',
  transitional: { silentJSONParsing: false },
});
