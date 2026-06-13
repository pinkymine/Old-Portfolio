// app/api/contact/route.js
import { NextResponse } from "next/server";
import nodemailer from 'nodemailer';

export async function POST(request) {
  try {
    const { name, email, message } = await request.json();

    // Validate required fields
    if (!name || !email || !message) {
      return NextResponse.json({
        success: false,
        message: "All fields are required"
      }, { status: 400 });
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({
        success: false,
        message: "Please provide a valid email address"
      }, { status: 400 });
    }

    // Create transporter using Gmail
    const transporter = nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_ADDRESS,
        pass: process.env.GMAIL_PASSKEY
      }
    });

    // Email content
    const mailOptions = {
      from: process.env.EMAIL_ADDRESS,
      to: process.env.EMAIL_ADDRESS, // Send to yourself
      subject: `New Contact Form Message from ${name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333; border-bottom: 2px solid #16f2b3; padding-bottom: 10px;">
            New Contact Form Submission
          </h2>
          
          <div style="background-color: #f9f9f9; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <h3 style="color: #555; margin-top: 0;">Contact Details:</h3>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
          </div>
          
          <div style="background-color: #fff; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
            <h3 style="color: #555; margin-top: 0;">Message:</h3>
            <p style="line-height: 1.6; color: #333;">${message.replace(/\n/g, '<br>')}</p>
          </div>
          
          <div style="margin-top: 20px; padding: 15px; background-color: #e8f5e8; border-radius: 5px;">
            <p style="margin: 0; color: #666; font-size: 12px;">
              This message was sent from your portfolio contact form on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}
            </p>
          </div>
        </div>
      `,
      // Plain text fallback
      text: `
        New Contact Form Submission
        
        Name: ${name}
        Email: ${email}
        
        Message:
        ${message}
        
        Sent on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}
      `
    };

    // Send email
    await transporter.sendMail(mailOptions);

    // Optional: Send confirmation email to the sender
    const confirmationOptions = {
      from: process.env.EMAIL_ADDRESS,
      to: email,
      subject: "Thanks for contacting me!",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333; border-bottom: 2px solid #16f2b3; padding-bottom: 10px;">
            Thanks for reaching out!
          </h2>
          
          <p>Hi ${name},</p>
          
          <p>Thank you for your message! I've received your inquiry and will get back to you as soon as possible.</p>
          
          <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p><strong>Your message:</strong></p>
            <p style="font-style: italic;">"${message}"</p>
          </div>
          
          <p>I typically respond within 24-48 hours.</p>
          
          <p>Best regards,<br>Your Name</p>
          
          <div style="margin-top: 20px; padding: 15px; background-color: #e8f5e8; border-radius: 5px;">
            <p style="margin: 0; color: #666; font-size: 12px;">
              This is an automated confirmation email. Please do not reply to this message.
            </p>
          </div>
        </div>
      `
    };

    try {
      await transporter.sendMail(confirmationOptions);
    } catch (confirmError) {
      console.log('Confirmation email failed to send, but main message was sent:', confirmError);
      // Don't fail the whole request if confirmation email fails
    }

    return NextResponse.json({
      success: true,
      message: "Message sent successfully! I'll get back to you soon."
    }, { status: 200 });

  } catch (error) {
    console.error('Contact form error:', error);
    
    // Handle specific Gmail errors
    if (error.code === 'EAUTH') {
      return NextResponse.json({
        success: false,
        message: "Email service authentication failed. Please try again later."
      }, { status: 500 });
    } else if (error.code === 'ECONNECTION') {
      return NextResponse.json({
        success: false,
        message: "Unable to connect to email service. Please try again later."
      }, { status: 500 });
    }
    
    return NextResponse.json({
      success: false,
      message: "Failed to send message. Please try again later."
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    success: true,
    message: "Contact API is working!",
    data: {
      message: "Use POST method to send contact form data",
      emailConfigured: !!process.env.EMAIL_ADDRESS && !!process.env.GMAIL_PASSKEY
    }
  }, { status: 200 });
}