class NotificationService {
    key;

    constructor(key) {
        this.key = key;
    }

    sendNotification(recipient, subject, content) {
        throw new Error("sendNotification() must be implemented by subclass");
    }
}

class EmailNotificationService extends NotificationService {
    constructor() {
        super("email");
    }

    sendNotification(recipient, subject, content) {
        console.log(`[EMAIL] Enviando para: ${recipient}`);
        console.log(`[EMAIL] Assunto: ${subject}`);
        console.log(`[EMAIL] Conteúdo: ${content}`);

        return {
            success: true,
            channel: this.key,
            recipient,
            subject,
            timestamp: new Date().toISOString()
        };
    }
}

class SMSNotificationService extends NotificationService {
    constructor() {
        super("sms");
    }

    sendNotification(recipient, subject, content) {
        console.log(`[SMS] Enviando para: ${recipient}`);
        console.log(`[SMS] Mensagem: ${content}`);

        return {
            success: true,
            channel: this.key,
            recipient,
            message: content,
            timestamp: new Date().toISOString()
        };
    }
}

class PushNotificationService extends NotificationService {
    constructor() {
        super("push");
    }

    sendNotification(recipient, subject, content) {
        console.log(`[PUSH] Enviando para: ${recipient}`);
        console.log(`[PUSH] Título: ${subject}`);
        console.log(`[PUSH] Conteúdo: ${content}`);

        return {
            success: true,
            channel: this.key,
            recipient,
            subject,
            content,
            timestamp: new Date().toISOString()
        };
    }
}

class NotificationFactory {
    static services = {
        "email": EmailNotificationService,
        "sms": SMSNotificationService,
        "push": PushNotificationService
    }

    static createService(type) {
        const ServiceClass = this.services[type.toLowerCase()];

        if (!ServiceClass) {
            throw new Error(`Tipo de notificação não suportado: ${type}`);
        }

        return new ServiceClass();
    }

    static determineServiceByRecipient(recipient) {
        if (recipient.includes('@')) {
            return this.createService('email');
        } else if (/^\+?\d{10,}$/.test(recipient.replace(/[\s-]/g, ''))) {
            return this.createService('sms');
        } else {
            return this.createService('push');
        }
    }

    static notify(type, recipient, subject, content) {
        const service = this.createService(type);
        return service.sendNotification(recipient, subject, content);
    }
}

export default NotificationFactory;
export { NotificationService, EmailNotificationService, SMSNotificationService, PushNotificationService };