class ApiKeyManager {
  constructor() {
    this.keys = [];
    this.currentIndex = 0;
    this.loadKeys();
  }

  loadKeys() {
    // Load all Gemini API keys from environment
    for (let i = 1; i <= 10; i++) {
      const key = process.env[`GEMINI_API_KEY_${i}`];
      if (key && key !== 'your-gemini-api-key-' + i) {
        this.keys.push({
          key: key,
          id: i,
          failCount: 0,
          lastUsed: null
        });
      }
    }

    if (this.keys.length === 0) {
      throw new Error('❌ No valid Gemini API keys found in .env file');
    }

    console.log(`✅ Loaded ${this.keys.length} Gemini API key(s)`);
  }

  getCurrentKey() {
    if (this.keys.length === 0) {
      throw new Error('No API keys available');
    }
    
    const keyObj = this.keys[this.currentIndex];
    keyObj.lastUsed = new Date();
    return keyObj.key;
  }

  getCurrentKeyInfo() {
    if (this.keys.length === 0) {
      return null;
    }
    return {
      id: this.keys[this.currentIndex].id,
      index: this.currentIndex,
      total: this.keys.length
    };
  }

  switchToNextKey() {
    const previousIndex = this.currentIndex;
    this.currentIndex = (this.currentIndex + 1) % this.keys.length;
    
    console.log(`🔄 Switching API key from #${this.keys[previousIndex].id} to #${this.keys[this.currentIndex].id}`);
    
    return this.getCurrentKey();
  }

  markKeyAsFailed() {
    this.keys[this.currentIndex].failCount++;
    console.log(`⚠️ API Key #${this.keys[this.currentIndex].id} failed (count: ${this.keys[this.currentIndex].failCount})`);
  }

  async callWithRetry(apiFunction, maxRetries = null) {
    // If maxRetries not specified, try all keys once
    const retries = maxRetries || this.keys.length;
    let lastError = null;

    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        const keyInfo = this.getCurrentKeyInfo();
        console.log(`🔑 Using API Key #${keyInfo.id} (${keyInfo.index + 1}/${keyInfo.total})`);
        
        const result = await apiFunction(this.getCurrentKey());
        
        // Success - reset fail count
        this.keys[this.currentIndex].failCount = 0;
        return result;
        
      } catch (error) {
        lastError = error;
        const isRateLimitError = 
          error.status === 429 || 
          error.message?.includes('quota') ||
          error.message?.includes('rate limit') ||
          error.message?.includes('429');

        if (isRateLimitError) {
          console.log(`⏱️ Rate limit hit on API Key #${this.keys[this.currentIndex].id}`);
          this.markKeyAsFailed();
          
          // Try next key if available
          if (attempt < retries - 1) {
            this.switchToNextKey();
            console.log('🔄 Retrying with next API key...');
            await this.sleep(1000); // Wait 1s before retry
            continue;
          }
        }
        
        // If not rate limit or last attempt, throw error
        throw error;
      }
    }

    // All retries exhausted
    throw new Error(`All API keys exhausted. Last error: ${lastError?.message}`);
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  getStats() {
    return this.keys.map((k, index) => ({
      id: k.id,
      isCurrent: index === this.currentIndex,
      failCount: k.failCount,
      lastUsed: k.lastUsed
    }));
  }
}

export default ApiKeyManager;

