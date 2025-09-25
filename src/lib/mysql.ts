import mysql from 'mysql2/promise';

interface DatabaseConfig {
  host: string;
  user: string;
  password: string;
  database: string;
  port?: number;
}

// Configuração do banco de dados MySQL
const dbConfig: DatabaseConfig = {
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'loja_fisica',
  port: parseInt(process.env.MYSQL_PORT || '3306')
};

let connection: mysql.Connection | null = null;

/**
 * Conecta ao banco de dados MySQL
 * @returns Promise<mysql.Connection>
 */
export async function connectToMySQL(): Promise<mysql.Connection> {
  try {
    if (!connection) {
      connection = await mysql.createConnection(dbConfig);
      console.log('Conectado ao MySQL com sucesso');
    }
    return connection;
  } catch (error) {
    console.error('Erro ao conectar ao MySQL:', error);
    throw error;
  }
}

/**
 * Executa uma query no banco de dados
 * @param query - SQL query
 * @param params - Parâmetros da query
 * @returns Promise com o resultado
 */
export async function executeQuery<T = unknown>(
  query: string,
  params: unknown[] = []
): Promise<T[]> {
  try {
    const conn = await connectToMySQL();
    const [rows] = await conn.execute(query, params);
    return rows as T[];
  } catch (error) {
    console.error('Erro ao executar query:', error);
    throw error;
  }
}

/**
 * Fecha a conexão com o banco de dados
 */
export async function closeConnection(): Promise<void> {
  try {
    if (connection) {
      await connection.end();
      connection = null;
      console.log('Conexão MySQL fechada');
    }
  } catch (error) {
    console.error('Erro ao fechar conexão MySQL:', error);
    throw error;
  }
}

/**
 * Verifica se a conexão está ativa
 * @returns boolean
 */
export function isConnected(): boolean {
  return connection !== null;
}

export default {
  connectToMySQL,
  executeQuery,
  closeConnection,
  isConnected
};