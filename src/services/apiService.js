import { secureStorage } from './secureStorage';

const API_BASE_URL = 'https://sandbox-job-app.bosselt.com';
const REQUEST_TIMEOUT = 10000;

/**
 * Add authorization token to request headers
 */
async function addAuthToken(headers = {}) {
  try {
    
    const token = await secureStorage.getToken();
   
    if (token) {
      headers.authorization = token;
     
    } else {
     
    }
  } catch (error) {
  
  }

  return headers;
}

/**
 * Handle timeout for fetch requests
 */
function fetchWithTimeout(url, options = {}, timeout = REQUEST_TIMEOUT) {
  return Promise.race([
    fetch(url, options),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Request timeout')), timeout)
    ),
  ]);
}

/**
 * Handle 401 responses
 */
async function handleUnauthorized(response) {
  if (response.status === 401) {
    await secureStorage.clearToken();
    // Trigger logout via app state
  }
  return response;
}

/**
 * Parse response based on content type
 */
async function parseResponse(response) {
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return await response.json();
  }
  return await response.text();
}

export const apiService = {
  /**
   * GET request
   */
  async get(url, options = {}) {
    const headers = await addAuthToken({
      'Content-Type': 'application/json',
      ...options.headers,
    });

    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}${url}`, {
        method: 'GET',
        headers,
        ...options,
      });

      await handleUnauthorized(response);

      if (!response.ok) {
        const data = await parseResponse(response);
        throw {
          response: {
            status: response.status,
            data: typeof data === 'string' ? { message: data } : data,
          },
        };
      }

      return {
        data: await parseResponse(response),
        status: response.status,
      };
    } catch (error) {
      throw error;
    }
  },

  /**
   * POST request
   */
  async post(url, data, options = {}) {
    
    const headers = await addAuthToken({
      'Content-Type': 'application/json',
      ...options.headers,
    });
   

    try {
      
      const response = await fetchWithTimeout(`${API_BASE_URL}${url}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
        ...options,
      });
      

      await handleUnauthorized(response);

      if (!response.ok) {
        const responseData = await parseResponse(response);
        throw {
          response: {
            status: response.status,
            data: typeof responseData === 'string' ? { message: responseData } : responseData,
          },
        };
      }

      return {
        data: await parseResponse(response),
        status: response.status,
      };
    } catch (error) {
      throw error;
    }
  },

  /**
   * PUT request
   */
  async put(url, data, options = {}) {
    const headers = await addAuthToken({
      'Content-Type': 'application/json',
      ...options.headers,
    });

    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}${url}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(data),
        ...options,
      });

      await handleUnauthorized(response);

      if (!response.ok) {
        const responseData = await parseResponse(response);
        throw {
          response: {
            status: response.status,
            data: typeof responseData === 'string' ? { message: responseData } : responseData,
          },
        };
      }

      return {
        data: await parseResponse(response),
        status: response.status,
      };
    } catch (error) {
      throw error;
    }
  },

  /**
   * DELETE request
   */
  async delete(url, options = {}) {
    const headers = await addAuthToken({
      'Content-Type': 'application/json',
      ...options.headers,
    });

    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}${url}`, {
        method: 'DELETE',
        headers,
        ...options,
      });

      await handleUnauthorized(response);

      if (!response.ok) {
        const data = await parseResponse(response);
        throw {
          response: {
            status: response.status,
            data: typeof data === 'string' ? { message: data } : data,
          },
        };
      }

      return {
        data: await parseResponse(response),
        status: response.status,
      };
    } catch (error) {
      throw error;
    }
  },

  /**
   * POST request with FormData (for multipart file uploads)
   */
  async postFormData(url, formData, options = {}) {
    const headers = await addAuthToken({
      ...options.headers,
    });
    // Don't set Content-Type for FormData - fetch will handle it

    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}${url}`, {
        method: 'POST',
        headers,
        body: formData,
        ...options,
      });

      await handleUnauthorized(response);

      if (!response.ok) {
        const responseData = await parseResponse(response);
        throw {
          response: {
            status: response.status,
            data: typeof responseData === 'string' ? { message: responseData } : responseData,
          },
        };
      }

      return {
        data: await parseResponse(response),
        status: response.status,
      };
    } catch (error) {
      throw error;
    }
  },
};
