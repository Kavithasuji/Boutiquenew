import { Injectable } from '@nestjs/common';
import { EmbeddingService } from 'src/automati-ai/vector-search/services/embedding.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { EmbeddingGeneratorRepository } from '../repositories/embedding-generator.repository';

@Injectable()
export class EmbeddingGeneratorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly embeddingService: EmbeddingService,
    private readonly repository: EmbeddingGeneratorRepository,
  ) {}

  /**
   * Build a rich embedding document for a metadata table
   * This creates comprehensive text that includes business context,
   * synonyms, relationships, and example questions to improve semantic search
   */
  private async buildEmbeddingDocument(table: any, glossaryTerms: any[]): Promise<string> {
    const sections: string[] = [];

    // Database Name
    if (table.databaseName) {
      sections.push(`Database:\n${table.databaseName}`);
    }

    // Module
    if (table.module) {
      sections.push(`Module:\n${table.module}`);
    }

    // Table Name
    sections.push(`Table Name:\n${table.tableName}`);

    // Business Entity (derived from table name or business description)
    const businessEntity = this.extractBusinessEntity(table);
    sections.push(`Business Entity:\n${businessEntity}`);

    // Also Known As (synonyms from glossary and derived variations)
    const synonyms = this.generateSynonyms(table, glossaryTerms);
    if (synonyms.length > 0) {
      sections.push(`Also Known As:\n${synonyms.join('\n')}`);
    }

    // Purpose (concise description of what the table does)
    const purpose = this.generatePurpose(table);
    sections.push(`Purpose:\n${purpose}`);

    // Business Description (expanded with action-oriented sentences)
    const businessDescription = this.expandBusinessDescription(table);
    sections.push(`Business Description:\n${businessDescription}`);

    // Columns with business meaning
    if (table.columns && table.columns.length > 0) {
      const columnDetails = table.columns
        .map((column: any) => {
          const columnName = column.columnName;
          const businessMeaning = column.businessMeaning || this.inferBusinessMeaning(column);
          return `${columnName}\n${businessMeaning}`;
        })
        .join('\n\n');
      sections.push(`Columns:\n${columnDetails}`);
    }

    // Relationships
    if (table.outgoingRelations && table.outgoingRelations.length > 0) {
      const relationshipDetails = table.outgoingRelations
        .map((relation: any) => {
          const relationType = this.formatRelationType(relation.relationType);
          return `${relationType} ${relation.targetTable.tableName}`;
        })
        .join('\n');
      sections.push(`Relationships:\n${relationshipDetails}`);
    }

    // Example Questions (from glossary and generated based on table context)
    const exampleQuestions = this.generateExampleQuestions(table, glossaryTerms);
    if (exampleQuestions.length > 0) {
      sections.push(`Example Questions:\n${exampleQuestions.join('\n')}`);
    }

    return sections.join('\n\n');
  }

  /**
   * Extract business entity name from table metadata
   */
  private extractBusinessEntity(table: any): string {
    // Try to get from business description or use table name
    if (table.businessDescription) {
      const firstSentence = table.businessDescription.split('.')[0];
      return firstSentence || table.tableName;
    }
    return table.tableName;
  }

  /**
   * Generate synonyms from glossary terms and table name variations
   */
  private generateSynonyms(table: any, glossaryTerms: any[]): string[] {
    const synonyms: string[] = [];

    // Add table name variations
    const tableName = table.tableName;
    if (tableName.endsWith('s')) {
      synonyms.push(tableName.slice(0, -1)); // singular form
    } else {
      synonyms.push(tableName + 's'); // plural form
    }

    // Add capitalized and title case variations
    synonyms.push(tableName.charAt(0).toUpperCase() + tableName.slice(1));
    synonyms.push(tableName
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' '));

    // Add synonyms from glossary that relate to this table
    const relatedGlossaryTerms = glossaryTerms.filter(term => {
      const relatedTables = term.relatedTables as string[] || [];
      return relatedTables.includes(table.tableName);
    });

    relatedGlossaryTerms.forEach(term => {
      if (term.term && !synonyms.includes(term.term)) {
        synonyms.push(term.term);
      }
    });

    // Add common business synonyms based on table name patterns
    const commonSynonyms = this.getCommonSynonyms(tableName);
    commonSynonyms.forEach(synonym => {
      if (!synonyms.includes(synonym)) {
        synonyms.push(synonym);
      }
    });

    return [...new Set(synonyms)]; // Remove duplicates
  }

  /**
   * Get common business synonyms for table name patterns
   */
  private getCommonSynonyms(tableName: string): string[] {
    const synonymMap: Record<string, string[]> = {
      'user': ['Customer', 'Buyer', 'Shopper', 'Registered User', 'Account Holder', 'Client'],
      'users': ['Customers', 'Buyers', 'Shoppers', 'Registered Users', 'Account Holders', 'Clients'],
      'product': ['Item', 'Goods', 'Merchandise', 'Inventory', 'SKU'],
      'products': ['Items', 'Goods', 'Merchandise', 'Inventory', 'SKUs'],
      'order': ['Purchase', 'Transaction', 'Sale', 'Booking'],
      'orders': ['Purchases', 'Transactions', 'Sales', 'Bookings'],
      'cart': ['Shopping Cart', 'Basket', 'Wishlist', 'Cart Items'],
      'category': ['Collection', 'Group', 'Type', 'Classification'],
      'categories': ['Collections', 'Groups', 'Types', 'Classifications'],
      'address': ['Location', 'Shipping Address', 'Billing Address', 'Contact Details'],
      'addresses': ['Locations', 'Shipping Addresses', 'Billing Addresses', 'Contact Details'],
      'payment': ['Transaction', 'Charge', 'Payment Method', 'Billing'],
      'inventory': ['Stock', 'Stock Level', 'Quantity', 'Available Items'],
    };

    const lowerTableName = tableName.toLowerCase();
    return synonymMap[lowerTableName] || [];
  }

  /**
   * Generate a concise purpose statement
   */
  private generatePurpose(table: any): string {
    if (table.description) {
      return table.description;
    }
    if (table.businessDescription) {
      // Extract first sentence as purpose
      const firstSentence = table.businessDescription.split('.')[0];
      return firstSentence;
    }
    return `Stores ${table.tableName} data.`;
  }

  /**
   * Expand business description with action-oriented sentences
   */
  private expandBusinessDescription(table: any): string {
    if (table.businessDescription) {
      return table.businessDescription;
    }

    // Generate action-oriented description based on table name
    const tableName = table.tableName;
    const entityName = tableName.charAt(0).toUpperCase() + tableName.slice(1);

    const actionTemplates: Record<string, string[]> = {
      'user': [
        'Customers register.',
        'Customers login.',
        'Customers purchase products.',
        'Customers manage shopping carts.',
        'Customers checkout.',
        'Customers save addresses.',
        'Customers track orders.',
      ],
      'product': [
        'Products are listed.',
        'Products have categories.',
        'Products have prices.',
        'Products have inventory.',
        'Products can be searched.',
      ],
      'order': [
        'Orders are created.',
        'Orders contain products.',
        'Orders have payment status.',
        'Orders have shipping status.',
        'Orders are tracked.',
      ],
      'cart': [
        'Customers add items to cart.',
        'Cart items are stored.',
        'Cart quantities are managed.',
        'Cart items are removed.',
      ],
    };

    const lowerTableName = tableName.toLowerCase();
    const templates = actionTemplates[lowerTableName] || [
      `${entityName} data is managed.`,
      `${entityName} records are stored.`,
      `${entityName} information is tracked.`,
    ];

    return templates.join('\n');
  }

  /**
   * Infer business meaning for a column if not provided
   */
  private inferBusinessMeaning(column: any): string {
    const columnName = column.columnName.toLowerCase();
    
    const meaningMap: Record<string, string> = {
      'id': 'Unique identifier',
      'name': 'Name of the entity',
      'email': 'Email address',
      'phone': 'Phone number',
      'address': 'Address information',
      'created_at': 'Creation timestamp',
      'updated_at': 'Last update timestamp',
      'price': 'Price amount',
      'quantity': 'Quantity or count',
      'status': 'Current status',
      'user_id': 'Reference to user',
      'product_id': 'Reference to product',
      'order_id': 'Reference to order',
    };

    // Check for partial matches
    for (const [key, meaning] of Object.entries(meaningMap)) {
      if (columnName.includes(key)) {
        return meaning;
      }
    }

    return column.dataType || 'Data field';
  }

  /**
   * Format relation type for human-readable output
   */
  private formatRelationType(relationType: string): string {
    const typeMap: Record<string, string> = {
      'ONE_TO_ONE': 'Related to',
      'ONE_TO_MANY': 'Has many',
      'MANY_TO_ONE': 'Belongs to',
      'MANY_TO_MANY': 'Has many-to-many with',
    };
    return typeMap[relationType] || relationType;
  }

  /**
   * Generate example questions based on table context and glossary
   */
  private generateExampleQuestions(table: any, glossaryTerms: any[]): string[] {
    const questions: string[] = [];
    const tableName = table.tableName;
    const entityName = tableName.charAt(0).toUpperCase() + tableName.slice(1);

    // Add basic question patterns
    questions.push(`Show ${tableName}`);
    questions.push(`List ${tableName}`);
    questions.push(`Find ${tableName.slice(0, -1) || tableName}`); // singular
    questions.push(`${entityName} details`);

    // Add context-specific questions based on table type
    const lowerTableName = tableName.toLowerCase();
    
    if (lowerTableName.includes('user') || lowerTableName.includes('customer')) {
      questions.push('Top spending customers');
      questions.push('Inactive customers');
      questions.push('New customers');
      questions.push('Customer with most orders');
    }

    if (lowerTableName.includes('product')) {
      questions.push('Most expensive products');
      questions.push('Products by category');
      questions.push('Low stock products');
      questions.push('Featured products');
    }

    if (lowerTableName.includes('order')) {
      questions.push('Recent orders');
      questions.push('Pending orders');
      questions.push('Completed orders');
      questions.push('Orders by status');
    }

    if (lowerTableName.includes('inventory') || lowerTableName.includes('stock')) {
      questions.push('Low stock items');
      questions.push('Out of stock products');
      questions.push('Inventory levels');
    }

    // Add questions from related glossary terms
    const relatedGlossaryTerms = glossaryTerms.filter(term => {
      const relatedTables = term.relatedTables as string[] || [];
      return relatedTables.includes(table.tableName);
    });

    relatedGlossaryTerms.forEach(term => {
      if (term.example && !questions.includes(term.example)) {
        questions.push(term.example);
      }
    });

    return [...new Set(questions)]; // Remove duplicates
  }

  async generateMetadataText() {
    // Fetch all tables with their relationships and columns
    const tables = await this.prisma.metadataTable.findMany({
      include: {
        columns: true,
        outgoingRelations: {
          include: {
            targetTable: true,
          },
        },
      },
    });

    // Fetch all glossary terms for synonym and example question generation
    const glossaryTerms = await this.prisma.businessGlossary.findMany();

    // Build rich embedding documents for each table
    const results: Array<{ metadataTableId: string; text: string }> = [];
    for (const table of tables) {
      const document = await this.buildEmbeddingDocument(table, glossaryTerms);
      
      results.push({
        metadataTableId: table.id,
        text: document,
      });
    }

    return results;
  }

  async generate() {
    await this.repository.deleteAll();

    const data = await this.generateMetadataText();

    for (const item of data) {
      console.log(item.text);

      const embedding = await this.embeddingService.generateEmbedding(
        item.text,
      );

      await this.repository.saveEmbedding(
        item.metadataTableId,
        embedding,
      );
    }

    return {
      total: data.length,
      message: 'Embeddings generated successfully.',
    };
  }
}