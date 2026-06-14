/**
 * Voice Controller
 * Handles voice command processing
 */

const { executeQuery, executeQuerySingle } = require('../utils/database');
const { logger } = require('../utils/logger');

// Available voice commands
const AVAILABLE_COMMANDS = [
  {
    command_name: 'open_inbox',
    description: 'Open and display inbox',
    example: 'Open inbox',
    category: 'navigation'
  },
  {
    command_name: 'compose_email',
    description: 'Start composing a new email',
    example: 'Compose email',
    category: 'email'
  },
  {
    command_name: 'read_latest',
    description: 'Read the latest email aloud',
    example: 'Read latest',
    category: 'email'
  },
  {
    command_name: 'send_email',
    description: 'Send the composed email',
    example: 'Send email',
    category: 'email'
  },
  {
    command_name: 'delete_email',
    description: 'Delete current email',
    example: 'Delete email',
    category: 'email'
  },
  {
    command_name: 'reply_email',
    description: 'Reply to current email',
    example: 'Reply',
    category: 'email'
  },
  {
    command_name: 'forward_email',
    description: 'Forward current email',
    example: 'Forward',
    category: 'email'
  },
  {
    command_name: 'open_contacts',
    description: 'Open contacts list',
    example: 'Open contacts',
    category: 'navigation'
  },
  {
    command_name: 'add_contact',
    description: 'Add a new contact',
    example: 'Add contact',
    category: 'contacts'
  },
  {
    command_name: 'search_emails',
    description: 'Search for emails',
    example: 'Search emails',
    category: 'email'
  },
  {
    command_name: 'read_unread',
    description: 'Read unread emails',
    example: 'Read unread',
    category: 'email'
  },
  {
    command_name: 'logout',
    description: 'Logout from the system',
    example: 'Logout',
    category: 'system'
  },
  {
    command_name: 'help',
    description: 'Show help information',
    example: 'Help',
    category: 'system'
  }
];

/**
 * Process voice command
 */
exports.processCommand = async (req, res, next) => {
  try {
    const { command_text, audio_blob, language, confidence } = req.body;

    if (!command_text) {
      return res.status(400).json({
        success: false,
        message: 'Command text is required'
      });
    }

    // Normalize command
    const normalizedCommand = normalizeCommand(command_text);
    
    if (!normalizedCommand) {
      await recordCommand(req.user.user_id, command_text, confidence, 'unknown', 'failed');
      
      return res.status(400).json({
        success: false,
        message: 'Command not recognized',
        code: 'UNKNOWN_COMMAND'
      });
    }

    // Record command
    const commandRecord = await recordCommand(
      req.user.user_id,
      command_text,
      confidence,
      normalizedCommand,
      'success'
    );

    // Execute command action
    const result = executeCommand(normalizedCommand, req.user.user_id);

    res.status(200).json({
      success: true,
      message: 'Command processed successfully',
      data: {
        command_id: commandRecord.insertId,
        command_name: normalizedCommand,
        command_text,
        confidence,
        action_executed: normalizedCommand,
        execution_status: 'success',
        result
      }
    });
  } catch (error) {
    logger.error('Process command error:', error.message);
    next(error);
  }
};

/**
 * Get voice command history
 */
exports.getCommandHistory = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const offset = parseInt(req.query.offset) || 0;

    const commands = await executeQuery(
      `SELECT command_id, command_name, command_text, confidence, execution_status, created_at
       FROM voice_commands
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [req.user.user_id, limit, offset]
    );

    const countResult = await executeQuerySingle(
      'SELECT COUNT(*) as total FROM voice_commands WHERE user_id = ?',
      [req.user.user_id]
    );

    res.status(200).json({
      success: true,
      data: {
        commands,
        pagination: {
          total: countResult.total,
          limit,
          offset,
          pages: Math.ceil(countResult.total / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get command history error:', error.message);
    next(error);
  }
};

/**
 * Get available voice commands
 */
exports.getAvailableCommands = (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      data: {
        commands: AVAILABLE_COMMANDS
      }
    });
  } catch (error) {
    logger.error('Get available commands error:', error.message);
    next(error);
  }
};

/**
 * Create custom voice shortcut
 */
exports.createShortcut = async (req, res, next) => {
  try {
    const { shortcut_key, action, description, language } = req.body;

    if (!shortcut_key || !action) {
      return res.status(400).json({
        success: false,
        message: 'Shortcut key and action are required'
      });
    }

    const result = await executeQuery(
      `INSERT INTO voice_shortcuts (user_id, shortcut_key, action, description, language)
       VALUES (?, ?, ?, ?, ?)`,
      [req.user.user_id, shortcut_key, action, description || null, language || 'en-US']
    );

    res.status(201).json({
      success: true,
      message: 'Voice shortcut created successfully',
      data: {
        shortcut_id: result.insertId,
        shortcut_key,
        action,
        created_at: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Create shortcut error:', error.message);
    next(error);
  }
};

/**
 * Get user shortcuts
 */
exports.getUserShortcuts = async (req, res, next) => {
  try {
    const shortcuts = await executeQuery(
      `SELECT shortcut_id, shortcut_key, action, description, language, is_active
       FROM voice_shortcuts
       WHERE user_id = ? AND is_active = true
       ORDER BY shortcut_key ASC`,
      [req.user.user_id]
    );

    res.status(200).json({
      success: true,
      data: {
        shortcuts
      }
    });
  } catch (error) {
    logger.error('Get shortcuts error:', error.message);
    next(error);
  }
};

/**
 * Normalize voice command
 */
function normalizeCommand(commandText) {
  const text = commandText.toLowerCase().trim();

  // Map natural language to command names
  const commandMap = {
    'open inbox': 'open_inbox',
    'inbox': 'open_inbox',
    'compose': 'compose_email',
    'compose email': 'compose_email',
    'new email': 'compose_email',
    'read': 'read_latest',
    'read latest': 'read_latest',
    'send': 'send_email',
    'send email': 'send_email',
    'delete': 'delete_email',
    'delete email': 'delete_email',
    'reply': 'reply_email',
    'forward': 'forward_email',
    'contacts': 'open_contacts',
    'open contacts': 'open_contacts',
    'add contact': 'add_contact',
    'new contact': 'add_contact',
    'search': 'search_emails',
    'search emails': 'search_emails',
    'read unread': 'read_unread',
    'unread': 'read_unread',
    'logout': 'logout',
    'exit': 'logout',
    'help': 'help',
    'assistance': 'help'
  };

  return commandMap[text] || null;
}

/**
 * Record voice command
 */
async function recordCommand(userId, commandText, confidence, commandName, status) {
  return executeQuery(
    `INSERT INTO voice_commands (user_id, command_name, command_text, confidence, execution_status)
     VALUES (?, ?, ?, ?, ?)`,
    [userId, commandName, commandText, confidence || 0, status]
  );
}

/**
 * Execute command action
 */
function executeCommand(commandName, userId) {
  // This function would execute the appropriate action based on the command
  // For now, returning a generic response
  return {
    action: commandName,
    status: 'executed',
    timestamp: new Date().toISOString()
  };
}

module.exports = exports;
