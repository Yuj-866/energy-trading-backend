import fs from 'fs';
import csv from 'csv-parser';

class ParserService {
  // Parse CSV from MATLAB
  parseCSV(filePath) {
    return new Promise((resolve, reject) => {
      const results = [];
      
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => {
          // Handle P2P Energy CSV format
          const result = [];
          
          // House 1
          if (data.House1_Solar_kW && data.House1_Load_kW) {
            result.push({
              houseId: 'House1',
              consumed: parseFloat(data.House1_Load_kW),
              produced: parseFloat(data.House1_Solar_kW),
              timestamp: data.timeStamps || Date.now(),
              surplus: parseFloat(data.House1_Solar_kW) - parseFloat(data.House1_Load_kW)
            });
          }

          // House 2
          if (data.House2_Solar_kW && data.House2_Load_kW) {
            result.push({
              houseId: 'House2',
              consumed: parseFloat(data.House2_Load_kW),
              produced: parseFloat(data.House2_Solar_kW),
              timestamp: data.timeStamps || Date.now(),
              surplus: parseFloat(data.House2_Solar_kW) - parseFloat(data.House2_Load_kW)
            });
          }

          // House 3
          if (data.House3_Solar_kW && data.House3_Load_kW) {
            result.push({
              houseId: 'House3',
              consumed: parseFloat(data.House3_Load_kW),
              produced: parseFloat(data.House3_Solar_kW),
              timestamp: data.timeStamps || Date.now(),
              surplus: parseFloat(data.House3_Solar_kW) - parseFloat(data.House3_Load_kW)
            });
          }

          results.push(...result);
        })
        .on('end', () => resolve(results))
        .on('error', (error) => reject(error));
    });
  }

  // Parse JSON from MATLAB
  parseJSON(data) {
    try {
      const parsed = JSON.parse(data);
      return parsed.map(house => ({
        houseId: house.houseId,
        consumed: parseFloat(house.consumed),
        produced: parseFloat(house.produced),
        timestamp: house.timestamp || Date.now(),
        surplus: parseFloat(house.produced) - parseFloat(house.consumed)
      }));
    } catch (error) {
      throw new Error('Invalid JSON format');
    }
  }

  // Calculate surplus/deficit
  calculateEnergyBalance(houses) {
    return houses.map(house => ({
      ...house,
      status: house.surplus > 0 ? 'SURPLUS' : house.surplus < 0 ? 'DEFICIT' : 'BALANCED',
      absValue: Math.abs(house.surplus)
    }));
  }
}

export default new ParserService();