import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Client } from './entities/client.entity';
import { LoyaltyCard, LoyaltyTier } from './entities/loyalty-card.entity';

@Injectable()
export class ClientService {
  constructor(
    @InjectRepository(Client)
    private readonly clientRepo: Repository<Client>,
    @InjectRepository(LoyaltyCard)
    private readonly loyaltyRepo: Repository<LoyaltyCard>,
  ) {}

  async getProfile(userId: string) {
    return this.clientRepo.findOne({
      where: { userId },
      relations: ['loyaltyCard', 'bookings', 'bookings.service'],
    });
  }

  async addVisit(clientId: string) {
    const client = await this.clientRepo.findOneBy({ id: clientId });
    client.visitCount += 1;
    
    // Update Loyalty Points
    const card = await this.loyaltyRepo.findOneBy({ clientId });
    card.points += 10; // 10 points per visit
    
    // Tier Logic
    if (card.points >= 500) card.tier = LoyaltyTier.PLATINUM;
    else if (card.points >= 250) card.tier = LoyaltyTier.GOLD;
    else if (card.points >= 100) card.tier = LoyaltyTier.SILVER;

    // Reward Logic: Every 10 visits = 1 free haircut
    if (client.visitCount % 10 === 0) {
      card.rewardsAvailable += 1;
    }

    await this.loyaltyRepo.save(card);
    return this.clientRepo.save(client);
  }
}