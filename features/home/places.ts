// Where each maker city is on the map: plain geography (latitude, longitude), nothing about the makers themselves.
// The cities and counts come from the manufacturer records; this table only places them. A city missing here is left off the map.
export const coords: Record<string, [number, number]> = {
  'Tirupur': [11.108, 77.341], 'Jaipur': [26.912, 75.787], 'Panipat': [29.391, 76.968], 'Alappuzha': [9.498, 76.339], 'Bengaluru': [12.972, 77.594],
  'Ludhiana': [30.901, 75.857], 'Bhagalpur': [25.244, 86.972], 'Kannur': [11.874, 75.373], 'Karur': [10.96, 78.077], 'Ahmedabad': [23.023, 72.572],
  'Kolkata': [22.573, 88.364], 'Erode': [11.341, 77.717], 'Surat': [21.17, 72.831], 'Coimbatore': [11.017, 76.956],
  'Ho Chi Minh City': [10.823, 106.63], 'Hanoi': [21.028, 105.854], 'Da Nang': [16.054, 108.202], 'Hue': [16.463, 107.585], 'Hoi An': [15.88, 108.338], 'Nam Dinh': [20.42, 106.168],
  'Gazipur': [23.999, 90.42], 'Chattogram': [22.357, 91.783], 'Savar': [23.858, 90.264], 'Narayanganj': [23.623, 90.5], 'Ashulia': [23.896, 90.277],
  'Ningbo': [29.868, 121.544], 'Shaoxing': [30.03, 120.58], 'Hangzhou': [30.274, 120.155], 'Guangzhou': [23.129, 113.264], 'Qingdao': [36.067, 120.383], 'Suzhou': [31.299, 120.585],
  'Phnom Penh': [11.556, 104.928], 'Siem Reap': [13.362, 103.86], 'Kampong Speu': [11.455, 104.52],
  'Bandung': [-6.917, 107.619], 'Bali': [-8.65, 115.217], 'Yogyakarta': [-7.797, 110.37],
  'Colombo': [6.927, 79.861], 'Kandy': [7.291, 80.636], 'Chiang Mai': [18.788, 98.985], 'Bangkok': [13.756, 100.502],
  'Faisalabad': [31.418, 73.079], 'Sialkot': [32.494, 74.531], 'Lahore': [31.52, 74.358],
  'Kathmandu': [27.717, 85.324], 'Kalibo': [11.706, 122.364], 'Luang Prabang': [19.886, 102.135], 'Kurashiki': [34.585, 133.772],
};
