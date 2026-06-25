import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper function to establish connection safely
async function getMySQLConnection(config: {
  host?: string;
  port?: number;
  user?: string;
  password?: string;
  database?: string;
}) {
  const host = config.host || process.env.MYSQL_HOST;
  const port = Number(config.port || process.env.MYSQL_PORT || 3307);
  const user = config.user || process.env.MYSQL_USER;
  const password = config.password || process.env.MYSQL_PASSWORD;
  const database = config.database || process.env.MYSQL_DATABASE;

  if (!host) {
    throw new Error("MySQL Host is not configured. Please supply connection parameters or define them in .env.");
  }

  return await mysql.createConnection({
    host,
    port,
    user,
    password,
    database,
    connectTimeout: 8000,
  });
}

// Auto-create essential tables on the external database
async function ensureTables(connection: mysql.Connection) {
  try {
    // 1. Create police_officers table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS police_officers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        phone VARCHAR(50),
        badge_number VARCHAR(50) UNIQUE,
        status VARCHAR(20) DEFAULT 'Active'
      )
    `);

    // 2. Create users/accounts table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(20) DEFAULT 'Police',
        phone VARCHAR(50),
        badge_number VARCHAR(50)
      )
    `);

    // 3. Create blacklist_whitelist table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS blacklist_whitelist (
        id INT AUTO_INCREMENT PRIMARY KEY,
        plate_number VARCHAR(50) UNIQUE NOT NULL,
        color VARCHAR(50) DEFAULT 'Trắng',
        list_type VARCHAR(20) DEFAULT 'Blacklist',
        reason TEXT,
        date_added VARCHAR(50)
      )
    `);

    // 4. Create scan_history table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS scan_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        plate_number VARCHAR(50) NOT NULL,
        color VARCHAR(50) DEFAULT 'Trắng',
        date_time VARCHAR(50) NOT NULL,
        location VARCHAR(255),
        police_name VARCHAR(255),
        is_flagged BOOLEAN DEFAULT FALSE,
        status_result VARCHAR(20) DEFAULT 'Clear'
      )
    `);
    console.log("[VNPR MySQL] Successfully verified and initialized database table structures.");
  } catch (err: any) {
    console.error("[VNPR MySQL] Warning - Table auto-initialization skipped or failed:", err.message);
  }
}

// Safe endpoint to check if MySQL env is configured
app.get("/api/mysql/config-metadata", (req, res) => {
  res.json({
    configured: !!process.env.MYSQL_HOST,
    host: process.env.MYSQL_HOST || "",
    port: process.env.MYSQL_PORT || "3306",
    user: process.env.MYSQL_USER || "",
    database: process.env.MYSQL_DATABASE || ""
  });
});

// 1. API: Test connection with custom configuration & auto-create tables
app.post("/api/mysql/test", async (req, res) => {
  const { host, port, user, password, database } = req.body;
  
  let connection;
  try {
    connection = await getMySQLConnection({ host, port, user, password, database });
    
    // Auto initialize VNPR tables on successful connection!
    await ensureTables(connection);

    // Get list of tables
    let tables: string[] = [];
    if (database || process.env.MYSQL_DATABASE) {
      const [rows] = await connection.query("SHOW TABLES");
      const key = `Tables_in_${database || process.env.MYSQL_DATABASE}`;
      tables = (rows as any[]).map(row => row[key] || Object.values(row)[0]);
    }

    res.json({
      success: true,
      message: "Successfully connected to external MySQL Database and initialized tables!",
      tables,
      config: {
        host: host || process.env.MYSQL_HOST,
        port: port || process.env.MYSQL_PORT || 3307,
        user: user || process.env.MYSQL_USER,
        database: database || process.env.MYSQL_DATABASE
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to establish database connection."
    });
  } finally {
    if (connection) {
      await connection.end().catch(() => {});
    }
  }
});

// Endpoint: Fetch all police officers directly from MySQL DB
app.get("/api/mysql/police", async (req, res) => {
  let connection;
  try {
    connection = await getMySQLConnection({});
    await ensureTables(connection);
    const [rows] = await connection.query("SELECT * FROM police_officers ORDER BY id ASC");
    const list = (rows as any[]).map(row => ({
      Id: row.id,
      Name: row.name,
      Email: row.email || "",
      Phone: row.phone || "",
      BadgeNumber: row.badge_number,
      Status: row.status || "Active"
    }));
    res.json({ success: true, data: list });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  } finally {
    if (connection) {
      await connection.end().catch(() => {});
    }
  }
});

// Endpoint: Add police officer to MySQL DB
app.post("/api/mysql/add-police", async (req, res) => {
  const { name, email, phone, badgeNumber, status, password } = req.body;
  if (!name || !badgeNumber) {
    return res.status(400).json({ success: false, message: "Name and BadgeNumber are required." });
  }
  let connection;
  try {
    connection = await getMySQLConnection({});
    await ensureTables(connection);

    // Insert or update police officer
    await connection.query(`
      INSERT INTO police_officers (name, email, phone, badge_number, status)
      VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE name = ?, email = ?, phone = ?, status = ?
    `, [name, email, phone, badgeNumber, status || "Active", name, email, phone, status || "Active"]);

    // Insert user credentials for authentication too
    await connection.query(`
      INSERT INTO users (username, password, role, phone, badge_number)
      VALUES (?, ?, 'Police', ?, ?)
      ON DUPLICATE KEY UPDATE phone = ?
    `, [badgeNumber.toLowerCase(), password || "123", phone, badgeNumber, phone]);

    res.json({ success: true, message: "Successfully added police officer and credentials to MySQL DB!" });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  } finally {
    if (connection) {
      await connection.end().catch(() => {});
    }
  }
});

// Endpoint: Update police officer in MySQL DB
app.post("/api/mysql/update-police", async (req, res) => {
  const { name, email, phone, badgeNumber, status } = req.body;
  if (!badgeNumber) {
    return res.status(400).json({ success: false, message: "BadgeNumber is required." });
  }
  let connection;
  try {
    connection = await getMySQLConnection({});
    await ensureTables(connection);

    await connection.query(`
      UPDATE police_officers 
      SET name = ?, email = ?, phone = ?, status = ?
      WHERE badge_number = ?
    `, [name, email, phone, status || "Active", badgeNumber]);

    await connection.query(`
      UPDATE users
      SET phone = ?
      WHERE badge_number = ?
    `, [phone, badgeNumber]);

    res.json({ success: true, message: "Successfully updated police officer in MySQL DB!" });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  } finally {
    if (connection) {
      await connection.end().catch(() => {});
    }
  }
});

// Endpoint: Add blacklist/whitelist item directly to MySQL DB
app.post("/api/mysql/add-blacklist", async (req, res) => {
  const { plateNumber, color, listType, reason } = req.body;
  if (!plateNumber) {
    return res.status(400).json({ success: false, message: "plateNumber is required." });
  }
  let connection;
  try {
    connection = await getMySQLConnection({});
    await ensureTables(connection);

    await connection.query(`
      INSERT INTO blacklist_whitelist (plate_number, color, list_type, reason, date_added)
      VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE color = ?, list_type = ?, reason = ?
    `, [
      plateNumber.toUpperCase().trim(), 
      color || 'Trắng', 
      listType || 'Blacklist', 
      reason || '', 
      new Date().toISOString().replace('T', ' ').substring(0, 10),
      color || 'Trắng',
      listType || 'Blacklist',
      reason || ''
    ]);

    res.json({ success: true, message: "Successfully saved entry to MySQL Database!" });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  } finally {
    if (connection) {
      await connection.end().catch(() => {});
    }
  }
});

// Endpoint: Remove blacklist/whitelist item from MySQL DB
app.post("/api/mysql/remove-blacklist", async (req, res) => {
  const { plateNumber } = req.body;
  if (!plateNumber) {
    return res.status(400).json({ success: false, message: "plateNumber is required." });
  }
  let connection;
  try {
    connection = await getMySQLConnection({});
    await ensureTables(connection);

    await connection.query(`
      DELETE FROM blacklist_whitelist WHERE plate_number = ?
    `, [plateNumber.toUpperCase().trim()]);

    res.json({ success: true, message: "Successfully removed entry from MySQL Database!" });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  } finally {
    if (connection) {
      await connection.end().catch(() => {});
    }
  }
});

// Endpoint: Add Scan History Log to MySQL DB
app.post("/api/mysql/add-scan", async (req, res) => {
  const { plateNumber, color, dateTime, location, policeName, isFlagged, statusResult } = req.body;
  if (!plateNumber) {
    return res.status(400).json({ success: false, message: "plateNumber is required." });
  }
  let connection;
  try {
    connection = await getMySQLConnection({});
    await ensureTables(connection);

    await connection.query(`
      INSERT INTO scan_history (plate_number, color, date_time, location, police_name, is_flagged, status_result)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      plateNumber.toUpperCase().trim(),
      color || 'Trắng',
      dateTime || new Date().toISOString().replace('T', ' ').substring(0, 19),
      location || 'Thực địa',
      policeName || 'Cảnh sát',
      isFlagged ? 1 : 0,
      statusResult || 'Clear'
    ]);

    res.json({ success: true, message: "Successfully registered scan history log in MySQL DB!" });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  } finally {
    if (connection) {
      await connection.end().catch(() => {});
    }
  }
});

// 2. API: Fetch tables
app.post("/api/mysql/tables", async (req, res) => {
  const { host, port, user, password, database } = req.body;
  let connection;
  try {
    connection = await getMySQLConnection({ host, port, user, password, database });
    const currentDbName = database || process.env.MYSQL_DATABASE;
    
    const [rows] = await connection.query("SHOW TABLES");
    const tables = (rows as any[]).map(row => Object.values(row)[0] as string);

    res.json({ success: true, tables });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  } finally {
    if (connection) {
      await connection.end().catch(() => {});
    }
  }
});

// 3. API: Fetch columns / structure of a specific table
app.post("/api/mysql/table-schema", async (req, res) => {
  const { host, port, user, password, database, tableName } = req.body;
  if (!tableName) {
    return res.status(400).json({ success: false, message: "tableName is required" });
  }

  let connection;
  try {
    connection = await getMySQLConnection({ host, port, user, password, database });
    const [columns] = await connection.query(`DESCRIBE ??`, [tableName]);
    const cols = (columns as any[]).map(col => ({
      field: col.Field,
      type: col.Type,
      null: col.Null,
      key: col.Key,
      default: col.Default
    }));

    res.json({ success: true, tableName, columns: cols });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  } finally {
    if (connection) {
      await connection.end().catch(() => {});
    }
  }
});

// 4. API: Pull data from a specific table to import into VNPR Lists (Blacklist/Whitelist)
app.post("/api/mysql/pull-registry", async (req, res) => {
  const { host, port, user, password, database, tableName, mapping } = req.body;
  // mapping is an object like: { plateColumn: '...', colorColumn: '...', typeColumn: '...', reasonColumn: '...' }
  if (!tableName || !mapping || !mapping.plateColumn) {
    return res.status(400).json({ success: false, message: "tableName and mapping (at least plateColumn) are required." });
  }

  let connection;
  try {
    connection = await getMySQLConnection({ host, port, user, password, database });
    
    // Select custom mapped columns
    const columnsToSelect = [mapping.plateColumn];
    if (mapping.colorColumn) columnsToSelect.push(mapping.colorColumn);
    if (mapping.typeColumn) columnsToSelect.push(mapping.typeColumn);
    if (mapping.reasonColumn) columnsToSelect.push(mapping.reasonColumn);

    // Build query safely
    const [rows] = await connection.query(
      `SELECT ${columnsToSelect.map(() => '??').join(', ')} FROM ?? LIMIT 100`,
      [...columnsToSelect, tableName]
    );

    // Map database rows into VNPR unified schema
    const importedItems = (rows as any[]).map((row, index) => {
      const typeVal = mapping.typeColumn ? String(row[mapping.typeColumn]).toLowerCase() : 'blacklist';
      const listType = typeVal.includes('white') || typeVal.includes('allow') ? 'Whitelist' : 'Blacklist';

      return {
        Id: index + 9000, // Large id offset to prevent client collision
        PlateNumber: String(row[mapping.plateColumn] || '').toUpperCase().trim(),
        Color: mapping.colorColumn ? String(row[mapping.colorColumn] || 'White') : 'White',
        ListType: listType,
        Reason: mapping.reasonColumn ? String(row[mapping.reasonColumn] || '') : "Imported from External MySQL DB",
        DateAdded: new Date().toISOString().replace('T', ' ').substring(0, 10)
      };
    });

    res.json({
      success: true,
      message: `Successfully pulled ${importedItems.length} records from external table: ${tableName}`,
      data: importedItems
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  } finally {
    if (connection) {
      await connection.end().catch(() => {});
    }
  }
});

// 5. API: Push local scan logs to an external MySQL Database table
app.post("/api/mysql/push-logs", async (req, res) => {
  const { host, port, user, password, database, tableName, logs, mapping } = req.body;
  if (!tableName || !logs || !Array.isArray(logs) || !mapping || !mapping.plateColumn) {
    return res.status(400).json({ success: false, message: "tableName, logs array, and mapping (at least plateColumn) are required." });
  }

  let connection;
  try {
    connection = await getMySQLConnection({ host, port, user, password, database });

    // Check if table exists or create it automatically if specified
    // Create query schema
    const plateCol = mapping.plateColumn;
    const colorCol = mapping.colorColumn || "color";
    const dateCol = mapping.dateColumn || "scan_time";
    const locCol = mapping.locationColumn || "location";
    const officerCol = mapping.officerColumn || "officer_name";
    const statusCol = mapping.statusColumn || "status_result";

    // Build insertion query
    const insertQuery = `
      INSERT INTO ?? (??, ??, ??, ??, ??, ??)
      VALUES ?
    `;

    // Package values dynamically based on local model properties
    const values = logs.map((log: any) => [
      log.PlateNumber,
      log.Color || 'Unknown',
      log.DateTime || new Date().toISOString().replace('T', ' ').substring(0, 19),
      log.Location || 'Unknown',
      log.PoliceName || 'System',
      log.StatusResult || 'Clear'
    ]);

    // Perform query with bulk insertions
    await connection.query(insertQuery, [
      tableName,
      plateCol,
      colorCol,
      dateCol,
      locCol,
      officerCol,
      statusCol,
      values
    ]);

    res.json({
      success: true,
      message: `Successfully synchronized and exported ${logs.length} scan logs into MySQL table: ${tableName}`
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: `Failed to push logs: ${error.message}. Please verify the external MySQL table column schema supports insertions.`
    });
  } finally {
    if (connection) {
      await connection.end().catch(() => {});
    }
  }
});

// Vite middleware configuration for development vs production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[VNPR Backend] Server running on http://localhost:${PORT}`);
  });
}

startServer();
