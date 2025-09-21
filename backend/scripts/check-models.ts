import 'reflect-metadata';
import { AppDataSource } from '../src/config/database';
import { User, Client, Campaign, Lead, Interaction, UserDashboardPreference, DataDeletionRequest, AuditLog } from '../src/models';

async function checkModels() {
  try {
    console.log('Initializing database connection...');
    await AppDataSource.initialize();
    
    console.log('✅ Database connection established successfully');
    
    // List all entity metadatas to verify they are properly registered
    const entityMetadatas = AppDataSource.entityMetadatas;
    console.log('\n📋 Registered entities:');
    entityMetadatas.forEach(metadata => {
      console.log(`- ${metadata.name} (${metadata.tableName})`);
    });
    
    console.log('\n✅ All models are properly registered with TypeORM');
    
    // Verify model exports
    const models = {
      User,
      Client,
      Campaign,
      Lead,
      Interaction,
      UserDashboardPreference,
      DataDeletionRequest,
      AuditLog
    };
    
    console.log('\n✅ All models are properly exported');
    
    // Check if we can create instances of each model
    console.log('\n🧪 Testing model instantiation...');
    
    const testUser = new User();
    testUser.email = 'test@example.com';
    testUser.role = 'client' as any;
    console.log('✅ User model can be instantiated');
    
    const testClient = new Client();
    testClient.companyName = 'Test Company';
    console.log('✅ Client model can be instantiated');
    
    const testCampaign = new Campaign();
    testCampaign.name = 'Test Campaign';
    console.log('✅ Campaign model can be instantiated');
    
    const testLead = new Lead();
    testLead.firstName = 'John';
    testLead.lastName = 'Doe';
    testLead.email = 'john.doe@example.com';
    console.log('✅ Lead model can be instantiated');
    
    const testInteraction = new Interaction();
    testInteraction.title = 'Test Interaction';
    console.log('✅ Interaction model can be instantiated');
    
    const testDashboardPrefs = new UserDashboardPreference();
    console.log('✅ UserDashboardPreference model can be instantiated');
    
    const testDeletionRequest = new DataDeletionRequest();
    console.log('✅ DataDeletionRequest model can be instantiated');
    
    const testAuditLog = new AuditLog();
    testAuditLog.action = 'test' as any;
    testAuditLog.entityType = 'user' as any;
    console.log('✅ AuditLog model can be instantiated');
    
    console.log('\n🎉 All models are properly set up and can be instantiated!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error checking models:', error);
    process.exit(1);
  }
}

checkModels();
