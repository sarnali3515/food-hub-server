import { APIError, betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma.js";
import nodemailer from "nodemailer";
const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});
export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "postgresql",
    }),
    trustedOrigins: [process.env.APP_URL],
    user: {
        additionalFields: {
            role: {
                type: "string",
                defaultValue: "CUSTOMER",
                required: false,
                input: true,
            },
            phone: {
                type: "string",
                required: false
            },
            status: {
                type: "string",
                defaultValue: "ACTIVE",
                required: false,
                input: false,
            }
        }
    },
    databaseHooks: {
        user: {
            create: {
                before: async (user) => {
                    // ADMIN block
                    if (user.role === "ADMIN") {
                        throw new APIError("BAD_REQUEST", {
                            message: "Cannot register as admin",
                        });
                    }
                    // Only CUSTOMER or PROVIDER allowed
                    if (user.role !== "CUSTOMER" && user.role !== "PROVIDER") {
                        user.role = "CUSTOMER";
                    }
                    // status lock
                    user.status = "ACTIVE";
                    return { data: user };
                },
                after: async (user) => {
                    // For Providers
                    if (user.role === "PROVIDER") {
                        await prisma.providerProfile.create({
                            data: {
                                userId: user.id,
                                restaurantName: user.name + "'s Kitchen",
                                address: "Please update your address",
                            },
                        });
                    }
                },
            },
        },
    },
    emailAndPassword: {
        enabled: true,
        autoSignIn: false,
        requireEmailVerification: true
    },
    emailVerification: {
        sendOnSignUp: true,
        autoSignInAfterVerification: true,
        sendVerificationEmail: async ({ user, url, token }, request) => {
            try {
                const verificationUrl = `${process.env.APP_URL}/verify-email?token=${token}`;
                // console.log({ user, url, token })
                const info = await transporter.sendMail({
                    from: '"Food Hub",<foodhub@gmail.com>',
                    to: user.email,
                    subject: "Please verify your email!",
                    html: `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Verify Your Email</title>
</head>

<body style="
  margin: 0;
  padding: 0;
  background-color: #f4f7fb;
  font-family: Arial, Helvetica, sans-serif;
  color: #1f2937;
">

  <table
    role="presentation"
    width="100%"
    cellspacing="0"
    cellpadding="0"
    border="0"
    style="background-color: #f4f7fb; padding: 40px 12px;"
  >
    <tr>
      <td align="center">

        <table
          role="presentation"
          width="100%"
          cellspacing="0"
          cellpadding="0"
          border="0"
          style="
            max-width: 560px;
            background-color: #ffffff;
            border-radius: 16px;
            overflow: hidden;
            border: 1px solid #e5e7eb;
          "
        >

          <!-- Header -->
          <tr>
            <td
              align="center"
              style="
                padding: 32px 24px;
                background-color: #4f46e5;
              "
            >
              <h1 style="
                margin: 0;
                color: #ffffff;
                font-size: 28px;
                font-weight: 700;
                letter-spacing: -0.5px;
              ">
                Food Hub
              </h1>

              <p style="
                margin: 10px 0 0;
                color: #e0e7ff;
                font-size: 14px;
              ">
                Order your cravings.
              </p>
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding: 36px 32px 24px;">

              <h2 style="
                margin: 0 0 16px;
                color: #111827;
                font-size: 24px;
                line-height: 1.4;
                text-align: center;
              ">
                Verify your email address
              </h2>

              <p style="
                margin: 0 0 16px;
                color: #4b5563;
                font-size: 15px;
                line-height: 1.8;
              ">
                Hi ${user.name || "there"},
              </p>

              <p style="
                margin: 0 0 24px;
                color: #4b5563;
                font-size: 15px;
                line-height: 1.8;
              ">
                Welcome to <strong>Food Hub!</strong>
                We're excited to have you join our community.
                Please verify your email address to activate
                your account and get started.
              </p>

              <!-- CTA Button -->
              <table
                role="presentation"
                cellspacing="0"
                cellpadding="0"
                border="0"
                align="center"
                style="margin: 0 auto 28px;"
              >
                <tr>
                  <td
                    align="center"
                    bgcolor="#4f46e5"
                    style="border-radius: 8px;"
                  >
                    <a
                      href="${verificationUrl}"
                      target="_blank"
                      style="
                        display: inline-block;
                        padding: 15px 32px;
                        color: #ffffff;
                        font-size: 15px;
                        font-weight: 700;
                        text-decoration: none;
                        border-radius: 8px;
                      "
                    >
                      Verify Email Address
                    </a>
                  </td>
                </tr>
              </table>

              <p style="
                margin: 0 0 10px;
                color: #6b7280;
                font-size: 13px;
                line-height: 1.7;
              ">
                If the button doesn't work, copy and paste
                this link into your browser:
              </p>

              <p style="
                margin: 0 0 24px;
                font-size: 13px;
                line-height: 1.8;
                word-break: break-all;
              ">
                <a
                  href="${verificationUrl}"
                  target="_blank"
                  style="color: #4f46e5;"
                >
                  ${verificationUrl}
                </a>
              </p>

              <!-- Security Notice -->
              <table
                role="presentation"
                width="100%"
                cellspacing="0"
                cellpadding="0"
                border="0"
                style="
                  background-color: #f9fafb;
                  border-radius: 8px;
                "
              >
                <tr>
                  <td style="padding: 16px;">
                    <p style="
                      margin: 0;
                      color: #6b7280;
                      font-size: 13px;
                      line-height: 1.7;
                    ">
                      <strong style="color: #374151;">
                        Security note:
                      </strong>
                      If you didn't create a Food Hub account,
                      you can safely ignore this email.
                    </p>
                  </td>
                </tr>
              </table>

              <p style="
                margin: 28px 0 0;
                color: #4b5563;
                font-size: 14px;
                line-height: 1.7;
              ">
                Thanks,<br />
                <strong>The Food Hub Team</strong>
              </p>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td
              align="center"
              style="
                padding: 20px 24px;
                background-color: #f9fafb;
                border-top: 1px solid #e5e7eb;
              "
            >
              <p style="
                margin: 0;
                color: #9ca3af;
                font-size: 12px;
                line-height: 1.8;
              ">
                &copy; ${new Date().getFullYear()} Food Hub.
                All rights reserved.
              </p>

              <p style="
                margin: 6px 0 0;
                color: #9ca3af;
                font-size: 12px;
              ">
                This is an automated email. Please do not reply.
              </p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
`,
                });
                console.log("Message sent:", info.messageId);
            }
            catch (error) {
                console.error(error);
                throw error;
            }
        },
    },
    socialProviders: {
        google: {
            prompt: "select_account consent",
            accessType: "offline",
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        },
    },
});
