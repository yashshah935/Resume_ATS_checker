/**
 * Premium service layer - handles all premium-tier API calls
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface CoachingResponse {
  gap_analysis: string;
  rewrite_suggestions: string[];
  strengths: string[];
  action_items: string[];
}

export interface PremiumScoreResponse {
  overall_score: number;
  matched_keywords: string[];
  missing_keywords: string[];
  total_jd_keywords: number;
  total_matched: number;
  resume_preview: string;
  jd_preview: string;
  coaching: CoachingResponse;
}

export interface UserPlan {
  user_id: string;
  plan: 'free' | 'premium';
  created_at: string;
}

class PremiumService {
  private userId: string | null = null;

  /**
   * Get or create a user (generates UUID if needed)
   */
  async getOrCreateUser(userId?: string, email?: string): Promise<{ user_id: string; plan: string }> {
    const params = new URLSearchParams();
    if (userId) params.append('user_id', userId);
    if (email) params.append('email', email);

    const response = await fetch(`${API_BASE_URL}/api/user/get-or-create?${params}`, {
      method: 'POST',
    });

    if (!response.ok) {
      throw new Error(`Failed to get/create user: ${response.statusText}`);
    }

    const data = await response.json();
    this.userId = data.user_id;
    return data;
  }

  /**
   * Get current user's plan
   */
  async getUserPlan(userId: string): Promise<UserPlan> {
    const response = await fetch(`${API_BASE_URL}/api/user/${userId}/plan`);

    if (!response.ok) {
      throw new Error(`Failed to get user plan: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Upgrade user to premium
   */
  async upgradeToPremium(userId: string): Promise<{ success: boolean; plan: string }> {
    const response = await fetch(`${API_BASE_URL}/api/user/${userId}/upgrade`, {
      method: 'POST',
    });

    if (!response.ok) {
      throw new Error(`Failed to upgrade user: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  }

  /**
   * Get AI coaching for premium users
   */
  async getCoaching(
    userId: string,
    resumeText: string,
    jdText: string,
    atsScore: number,
    matchedKeywords: string[],
    missingKeywords: string[]
  ): Promise<PremiumScoreResponse> {
    const params = new URLSearchParams({
      user_id: userId,
      resume_text: resumeText,
      jd_text: jdText,
      ats_score: atsScore.toString(),
      matched_keywords: JSON.stringify(matchedKeywords),
      missing_keywords: JSON.stringify(missingKeywords),
    });

    const response = await fetch(`${API_BASE_URL}/api/premium/coach?${params}`, {
      method: 'POST',
    });

    if (!response.ok) {
      throw new Error(`Failed to get coaching: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Set the current user ID
   */
  setUserId(userId: string) {
    this.userId = userId;
  }

  /**
   * Get current user ID
   */
  getUserId(): string | null {
    return this.userId;
  }

  /**
   * Check if user is premium
   */
  async isPremium(userId: string): Promise<boolean> {
    try {
      const plan = await this.getUserPlan(userId);
      return plan.plan === 'premium';
    } catch {
      return false;
    }
  }
}

// Export singleton instance
export const premiumService = new PremiumService();
