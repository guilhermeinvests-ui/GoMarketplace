import axios from 'axios';
import { Platform } from 'react-native';

// The fake API (json-server) runs on the development machine, port 3333.
// The iOS simulator shares the host network, so `localhost` works there.
// The Android emulator reaches the host machine through the 10.0.2.2 alias.
// On a physical device neither works: replace the host below with your
// computer's LAN IP address (e.g. 'http://192.168.0.10:3333') and make sure
// the phone and computer are on the same network.
const baseURL =
  Platform.OS === 'android' ? 'http://10.0.2.2:3333' : 'http://localhost:3333';

const api = axios.create({
  baseURL,
});

export default api;
