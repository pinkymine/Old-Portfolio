// app/api/recaptcha/route.js
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const reqBody = await request.json();
    const secret_key = process.env.NEXT_PUBLIC_RECAPTCHA_SECRET_KEY;
    const site_key = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

    console.log('reCAPTCHA verification request received');
    console.log('Site key configured:', !!site_key);
    console.log('Secret key configured:', !!secret_key);
    console.log('Token received:', !!reqBody.token);

    // Validate required fields
    if (!reqBody.token) {
      return NextResponse.json({
        error: "ReCAPTCHA token is required",
        success: false,
      }, { status: 400 });
    }

    if (!secret_key) {
      console.error('ReCAPTCHA secret key is not configured');
      return NextResponse.json({
        error: "ReCAPTCHA is not properly configured - missing secret key",
        success: false,
        debug: {
          secretKeyConfigured: false,
          siteKeyConfigured: !!site_key
        }
      }, { status: 500 });
    }

    if (!site_key) {
      console.error('ReCAPTCHA site key is not configured');
      return NextResponse.json({
        error: "ReCAPTCHA is not properly configured - missing site key",
        success: false,
        debug: {
          secretKeyConfigured: !!secret_key,
          siteKeyConfigured: false
        }
      }, { status: 500 });
    }

    // Use URLSearchParams for proper form encoding
    const formData = new URLSearchParams();
    formData.append('secret', secret_key);
    formData.append('response', reqBody.token);

    console.log('Sending verification request to Google...');

    const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Google reCAPTCHA API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Google reCAPTCHA API response:', data);
    
    // Check if verification was successful
    if (data.success) {
      // For reCAPTCHA v3, check the score (0.0-1.0, higher is better)
      const score = data.score || 1; // Default to 1 for v2
      const minScore = 0.5; // Adjust this threshold as needed

      console.log(`reCAPTCHA verification successful. Score: ${score}`);

      if (score >= minScore) {
        return NextResponse.json({
          message: "Captcha verification successful!",
          success: true,
          score: score,
        }, { status: 200 });
      } else {
        console.warn(`reCAPTCHA score too low: ${score}`);
        return NextResponse.json({
          error: `Captcha verification failed - low confidence score (${score})`,
          success: false,
          score: score,
        }, { status: 400 });
      }
    }

    // Log error codes for debugging
    console.error('reCAPTCHA verification failed:', data['error-codes']);
    
    return NextResponse.json({
      error: "Captcha verification failed!",
      success: false,
      errorCodes: data['error-codes'] || [],
      details: getErrorMessage(data['error-codes']),
      debug: {
        googleResponse: data,
        timestamp: new Date().toISOString()
      }
    }, { status: 400 });

  } catch (error) {
    console.error('reCAPTCHA verification error:', error.message);
    return NextResponse.json({
      error: "Captcha verification failed due to server error!",
      success: false,
      details: error.message,
      debug: {
        timestamp: new Date().toISOString(),
        errorType: error.constructor.name
      }
    }, { status: 500 });
  }
}

export async function GET(request) {
  const secret_key = process.env.NEXT_PUBLIC_RECAPTCHA_SECRET_KEY;
  const site_key = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  
  return NextResponse.json({
    success: true,
    message: 'ReCAPTCHA verification endpoint is working!',
    data: {
      message: 'Use POST method to verify reCAPTCHA tokens',
      configuration: {
        siteKeyConfigured: !!site_key,
        secretKeyConfigured: !!secret_key,
        siteKeyLength: site_key ? site_key.length : 0,
        secretKeyLength: secret_key ? secret_key.length : 0,
      }
    }
  }, { status: 200 });
}

// Helper function to get user-friendly error messages
function getErrorMessage(errorCodes) {
  if (!errorCodes || errorCodes.length === 0) return 'Unknown error';
  
  const messages = {
    'missing-input-secret': 'The secret parameter is missing',
    'invalid-input-secret': 'The secret parameter is invalid or malformed',
    'missing-input-response': 'The response parameter is missing',
    'invalid-input-response': 'The response parameter is invalid or malformed',
    'bad-request': 'The request is invalid or malformed',
    'timeout-or-duplicate': 'The response is no longer valid (timeout or duplicate)',
  };

  return errorCodes.map(code => messages[code] || code).join(', ');
}