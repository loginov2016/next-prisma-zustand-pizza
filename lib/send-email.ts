'use server';

import { Resend } from 'resend';

export const sendEmail = async ( to: string, subject: string, template: React.ReactNode) => {
    const resend = new Resend(process.env.NEXT_PUBLIC_RESEND_API_KEY);

    const { data, error } = await resend.emails.send({
            from: 'loginov_av_2025@super-pizza.site',
            to,
            subject,
            text: '',
            react: template,
    });

    if (error) {
        return error;
    }

    return data;
}