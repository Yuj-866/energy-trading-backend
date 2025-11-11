import fs from 'fs';
import path from 'path';
import web3Service from './web3Service.js';

class MatlabParser {
  constructor() {
    this.matlabDataPath = process.env.MATLAB_DATA_PATH || './uploads';
    this.processedFiles = new Set();
  }

  parseCSVData(filePath) {
    console.log(`📂 Reading CSV file: ${filePath}`);
    const fileContent = fs.readFileSync(filePath, 'utf8');
    const lines = fileContent.split('\n').filter(line => line.trim());
    
    const headers = lines[0].split(',').map(h => h.trim());
    const records = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      const record = {};
      for (let j = 0; j < headers.length; j++) {
        record[headers[j]] = values[j];
      }
      records.push(record);
    }

    console.log(`✅ Parsed ${records.length} records`);
    return records;
  }

  transformP2PEnergyRow(row) {
    const result = [];
    if (row.House1_Solar_kW && row.House1_Load_kW) {
      result.push({
        houseId: 'House1',
        timestamp: row.timeStamps,
        produced: Math.max(0, parseFloat(row.House1_Solar_kW)),
        consumed: Math.max(0, parseFloat(row.House1_Load_kW))
      });
    }
    if (row.House2_Solar_kW && row.House2_Load_kW) {
      result.push({
        houseId: 'House2',
        timestamp: row.timeStamps,
        produced: Math.max(0, parseFloat(row.House2_Solar_kW)),
        consumed: Math.max(0, parseFloat(row.House2_Load_kW))
      });
    }
    if (row.House3_Solar_kW && row.House3_Load_kW) {
      result.push({
        houseId: 'House3',
        timestamp: row.timeStamps,
        produced: Math.max(0, parseFloat(row.House3_Solar_kW)),
        consumed: Math.max(0, parseFloat(row.House3_Load_kW))
      });
    }
    return result;
  }

  async processFile(filePath) {
    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}`);
    }

    if (this.processedFiles.has(filePath)) {
      console.log(`⏭️  File already processed`);
      return { skipped: true };
    }

    console.log('\n' + '='.repeat(70));
    console.log(`🔄 Processing: ${path.basename(filePath)}`);
    console.log('='.repeat(70));

    const records = this.parseCSVData(filePath);
    let successCount = 0;
    let skippedCount = 0;

    for (const record of records) {
      const energyDataList = this.transformP2PEnergyRow(record);
      
      for (const energyData of energyDataList) {
        if (parseFloat(energyData.produced) === 0) {
          skippedCount++;
          continue;
        }

        try {
          await web3Service.submitEnergyData(
            energyData.houseId,
            energyData.consumed,
            energyData.produced
          );
          successCount++;
          console.log(`✅ ${energyData.houseId}: ${energyData.produced}kW`);
        } catch (error) {
          console.error(`❌ ${energyData.houseId}: ${error.message}`);
        }
      }
    }

    this.processedFiles.add(filePath);
    this.archiveFile(filePath);

    console.log(`\n✅ Complete! Success: ${successCount}, Skipped: ${skippedCount}\n`);
    return { success: true, successCount, skippedCount };
  }

  archiveFile(filePath) {
    const processedDir = path.join(path.dirname(filePath), 'processed');
    if (!fs.existsSync(processedDir)) {
      fs.mkdirSync(processedDir, { recursive: true });
    }
    const fileName = path.basename(filePath);
    const newPath = path.join(processedDir, `${Date.now()}_${fileName}`);
    fs.renameSync(filePath, newPath);
  }

  watchDirectory(directoryPath) {
    if (!fs.existsSync(directoryPath)) {
      fs.mkdirSync(directoryPath, { recursive: true });
    }
    console.log(`👀 Watching: ${directoryPath}`);
    
    fs.watch(directoryPath, async (eventType, filename) => {
      if (!filename || !filename.endsWith('.csv')) return;
      setTimeout(async () => {
        try {
          const filePath = path.join(directoryPath, filename);
          if (fs.existsSync(filePath)) {
            console.log(`🔔 Detected: ${filename}`);
            await this.processFile(filePath);
          }
        } catch (error) {
          console.error('Error:', error.message);
        }
      }, 2000);
    });
  }

  getStats() {
    return {
      processedFiles: this.processedFiles.size,
      watchedDirectory: this.matlabDataPath,
      timestamp: new Date().toISOString()
    };
  }

  async processFromPath(filePath) {
    try {
      return await this.processFile(filePath);
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

export default new MatlabParser();