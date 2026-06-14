/**
 * Utility Functions for Database Operations
 */

const pool = require('../config/database');
const { logger } = require('./logger');

/**
 * Execute a database query
 * @param {string} query - SQL query
 * @param {array} params - Query parameters
 * @returns {Promise} Query result
 */
async function executeQuery(query, params = []) {
  let connection;
  try {
    connection = await pool.getConnection();
    const [results] = await connection.execute(query, params);
    return results;
  } catch (error) {
    logger.error('Database Query Error:', {
      query,
      error: error.message
    });
    throw error;
  } finally {
    if (connection) connection.release();
  }
}

/**
 * Execute a single row query
 * @param {string} query - SQL query
 * @param {array} params - Query parameters
 * @returns {Promise} Single row or null
 */
async function executeQuerySingle(query, params = []) {
  const results = await executeQuery(query, params);
  return results.length > 0 ? results[0] : null;
}

/**
 * Get database connection
 * @returns {Promise} Database connection
 */
async function getConnection() {
  return pool.getConnection();
}

/**
 * Begin transaction
 * @param {object} connection - Database connection
 * @returns {Promise}
 */
async function beginTransaction(connection) {
  await connection.beginTransaction();
}

/**
 * Commit transaction
 * @param {object} connection - Database connection
 * @returns {Promise}
 */
async function commit(connection) {
  await connection.commit();
}

/**
 * Rollback transaction
 * @param {object} connection - Database connection
 * @returns {Promise}
 */
async function rollback(connection) {
  await connection.rollback();
}

module.exports = {
  executeQuery,
  executeQuerySingle,
  getConnection,
  beginTransaction,
  commit,
  rollback
};
