import path from "node:path";
import nodeMailer from "nodemailer";
import config from "../config";

// Gmail SMTP over implicit TLS. The app password comes from GOOGLE_APP_PASSWORD
// (never hardcoded). Callers always await transporter.sendMail(...) before
// sending the HTTP response, so mail failures surface as real errors.
const transporter = nodeMailer.createTransport({
	host: "smtp.gmail.com",
	port: 465,
	secure: true,
	auth: {
		user: config.email_sender,
		pass: config.google_app_password,
	},
});

export const brandLogoAttachment = {
	filename: "brand-logo.png",
	path: path.resolve(process.cwd(), "public", "brand-logo.png"),
	cid: "brand-logo",
};

export default transporter;
