import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment, PaymentStatus } from './entities/payment.entity';

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
  ) {}

  async createIntent(bookingId: string, amount: number) {
    // In production, integrate with Stripe:
    // const intent = await stripe.paymentIntents.create({ amount, currency: 'usd' });
    
    const payment = this.paymentRepo.create({
      bookingId,
      amount,
      status: PaymentStatus.PENDING,
      stripeId: 'pi_mock_' + Math.random().toString(36).substr(2, 9),
    });

    return this.paymentRepo.save(payment);
  }

  async confirmPayment(stripeId: string) {
    const payment = await this.paymentRepo.findOneBy({ stripeId });
    payment.status = PaymentStatus.PAID;
    return this.paymentRepo.save(payment);
  }
}