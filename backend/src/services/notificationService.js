const whatsappService = require('./whatsappService');
const { supabase } = require('../config/supabase');
const schemeModel = require('../models/schemeModel');
const { evaluateProfile } = require('./eligibilityService');
const { getRecommendedSchemes } = require('./similarityService');

class NotificationService {

  /**
   * Fetches all users who have opted in for WhatsApp notifications.
   */
  async _getOptedInUsers() {
    if (!supabase) throw new Error('Supabase client not configured');

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('wa_consent', true)
      .not('whatsapp_number', 'is', null);

    if (error) throw error;
    return data || [];
  }

  /**
   * Fetches ALL user profiles (needed for similarity calculations).
   */
  async _getAllUsers() {
    if (!supabase) throw new Error('Supabase client not configured');

    const { data, error } = await supabase.from('profiles').select('*');
    if (error) throw error;
    return data || [];
  }

  /**
   * Combined notification: tracked scheme updates + eligibility + similarity recommendations.
   */
  async notifyUsers() {
    try {
      const users = await this._getOptedInUsers();
      const allUsers = await this._getAllUsers();
      const allSchemes = await schemeModel.getAllSchemes();
      let sentCount = 0;

      for (const user of users) {
        let messageParts = [];
        const trackedSchemeIds = user.opted_schemes || [];

        // --- Part 1: Updates on tracked schemes ---
        if (trackedSchemeIds.length > 0) {
          const trackedSchemes = allSchemes.filter(s => trackedSchemeIds.includes(s.id));
          if (trackedSchemes.length > 0) {
            messageParts.push(
              `📋 *Updates on your tracked schemes:*\n` +
              trackedSchemes.map(s => `  • ${s.name}`).join('\n')
            );
          }
        }

        // --- Part 2: Eligibility-based recommendations ---
        const untrackedSchemes = allSchemes.filter(s => !trackedSchemeIds.includes(s.id));
        const evaluated = evaluateProfile(user, untrackedSchemes);
        const eligibleSchemes = evaluated.filter(e => e.eligible).map(e => e.scheme);

        if (eligibleSchemes.length > 0) {
          messageParts.push(
            `✅ *You are eligible for these schemes:*\n` +
            eligibleSchemes.map(s => `  • ${s.name}`).join('\n')
          );
        }

        // --- Part 3: User-similarity recommendations ---
        const recommendations = getRecommendedSchemes(user, allUsers);
        if (recommendations.length > 0) {
          const recSchemes = recommendations.slice(0, 3); // top 3
          const recNames = [];
          for (const rec of recSchemes) {
            const scheme = allSchemes.find(s => s.id === rec.schemeId);
            if (scheme) recNames.push(`  • ${scheme.name} (${rec.recommendedBy} similar users applied)`);
          }
          if (recNames.length > 0) {
            messageParts.push(
              `👥 *Users like you also applied for:*\n` + recNames.join('\n')
            );
          }
        }

        // --- Send combined message ---
        if (messageParts.length > 0) {
          const message = `Hi there! 👋\n\n${messageParts.join('\n\n')}\n\n🔗 Visit CivicAssist to learn more and apply!`;
          const success = await whatsappService.sendMessage(user.whatsapp_number, message);
          if (success) sentCount++;
        }
      }

      return { success: true, processedUsers: users.length, messagesSent: sentCount };
    } catch (e) {
      console.error('Error during notification processing:', e);
      return { success: false, error: e.message };
    }
  }

  /**
   * Notifies relevant users when a new scheme is added.
   * Evaluates all opted-in users against the new scheme's eligibility rules.
   */
  async notifyNewScheme(schemeId) {
    try {
      const scheme = await schemeModel.getSchemeById(schemeId);
      if (!scheme) return { success: false, error: `Scheme ${schemeId} not found` };

      const users = await this._getOptedInUsers();
      let sentCount = 0;

      for (const user of users) {
        const [evaluation] = evaluateProfile(user, [scheme]);

        if (evaluation.eligible) {
          const message =
            `🎉 *New Scheme Alert!*\n\n` +
            `A new government scheme has been added that you're eligible for:\n\n` +
            `📌 *${scheme.name}*\n` +
            `${scheme.description}\n\n` +
            `💰 *Benefits:* ${scheme.benefits}\n` +
            `📄 *Required Documents:* ${(scheme.requiredDocuments || scheme.required_documents || []).join(', ')}\n\n` +
            `🔗 Visit CivicAssist to apply now!`;

          const success = await whatsappService.sendMessage(user.whatsapp_number, message);
          if (success) sentCount++;
        }
      }

      return { success: true, schemeName: scheme.name, eligibleUsers: sentCount };
    } catch (e) {
      console.error('Error notifying about new scheme:', e);
      return { success: false, error: e.message };
    }
  }

  /**
   * Sends similarity-based recommendations only.
   */
  async notifyRecommendations() {
    try {
      const users = await this._getOptedInUsers();
      const allUsers = await this._getAllUsers();
      const allSchemes = await schemeModel.getAllSchemes();
      let sentCount = 0;

      for (const user of users) {
        const recommendations = getRecommendedSchemes(user, allUsers);
        if (recommendations.length === 0) continue;

        const topRecs = recommendations.slice(0, 5);
        const recLines = [];

        for (const rec of topRecs) {
          const scheme = allSchemes.find(s => s.id === rec.schemeId);
          if (scheme) {
            recLines.push(`  • *${scheme.name}* — ${rec.recommendedBy} similar users applied (${Math.round(rec.avgSimilarity * 100)}% match)`);
          }
        }

        if (recLines.length > 0) {
          const message =
            `👥 *Personalized Recommendations*\n\n` +
            `Based on citizens with similar profiles, you might benefit from:\n\n` +
            recLines.join('\n') +
            `\n\n🔗 Visit CivicAssist to explore and apply!`;

          const success = await whatsappService.sendMessage(user.whatsapp_number, message);
          if (success) sentCount++;
        }
      }

      return { success: true, processedUsers: users.length, messagesSent: sentCount };
    } catch (e) {
      console.error('Error sending recommendations:', e);
      return { success: false, error: e.message };
    }
  }
}

module.exports = new NotificationService();
