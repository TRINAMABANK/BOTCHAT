/**
 * TRÍ AI ULTIMATE ROBOT – KNOWLEDGE GRAPH ENGINE (BỘ MÁY ĐỒ THỊ TRI THỨC NGỮ NGHĨA)
 * DOCTOR-LEVEL ALL-DOMAIN ONTOLOGY – STAGE 3
 * 
 * Capabilities:
 * 1. Ontology Entities: Node thực thể (Product, Customer, Brand, Category, Component, Service, Policy).
 * 2. Directed Semantic Relations: Cạnh quan hệ ngữ nghĩa có trọng số (COMPATIBLE_WITH, HAS_PURCHASED, REQUIRES_SERVICE, SUPERSEDES, BELONGS_TO).
 * 3. Multi-Hop Graph Traversal: Truy vấn đồ thị bắc cầu 1-hop, 2-hop phát hiện liên kết ẩn.
 * 4. Catalog & Customer Sync: Tự động trích xuất và đồng bộ thực thể từ bảng products, leads.
 * 5. Graph-Augmented Context: Sinh bản đồ tri thức cục bộ bổ trợ cho CentralBrain & RAG.
 */

import { randomUUID } from 'crypto';
import db from '../../db.js';

export const ENTITY_TYPES = {
  PRODUCT: 'PRODUCT',
  CUSTOMER: 'CUSTOMER',
  BRAND: 'BRAND',
  CATEGORY: 'CATEGORY',
  COMPONENT: 'COMPONENT',
  SERVICE: 'SERVICE',
  POLICY: 'POLICY',
  ORGANIZATION: 'ORGANIZATION'
};

export const RELATION_TYPES = {
  HAS_PURCHASED: 'HAS_PURCHASED',         // Khách hàng đã mua sản phẩm
  COMPATIBLE_WITH: 'COMPATIBLE_WITH',     // Thiết bị tương thích với linh kiện/vật tư
  REQUIRES_SERVICE: 'REQUIRES_SERVICE',   // Thiết bị cần dịch vụ bảo trì/lắp đặt
  SUPERSEDES: 'SUPERSEDES',               // Thế hệ mới thay thế thế hệ cũ
  BELONGS_TO: 'BELONGS_TO',               // Thuộc danh mục hoặc thương hiệu
  REGULATED_BY: 'REGULATED_BY',           // Bị chi phối bởi quy chế/chính sách
  ASSOCIATED_WITH: 'ASSOCIATED_WITH'      // Quan hệ liên kết khái niệm
};

export class KnowledgeGraphEngine {
  /**
   * 1. Upsert Entity Node into Knowledge Graph
   */
  static async upsertEntity(params = {}) {
    const {
      name,
      entityType = ENTITY_TYPES.PRODUCT,
      canonicalId = null,
      properties = {},
      orgId = 'org_default'
    } = params;

    if (!name || typeof name !== 'string') return null;

    const trimmedName = name.trim();
    const now = new Date().toISOString();
    const propsJson = typeof properties === 'string' ? properties : JSON.stringify(properties);

    try {
      // Check if entity already exists by name or canonicalId
      let existing = null;
      if (canonicalId) {
        existing = await db.get(
          'SELECT id FROM ai_knowledge_entities WHERE canonical_id = ? AND org_id = ?',
          [canonicalId, orgId]
        );
      }
      if (!existing) {
        existing = await db.get(
          'SELECT id FROM ai_knowledge_entities WHERE LOWER(name) = LOWER(?) AND org_id = ?',
          [trimmedName, orgId]
        );
      }

      if (existing) {
        await db.run(`
          UPDATE ai_knowledge_entities
          SET name = ?, entity_type = ?, canonical_id = COALESCE(?, canonical_id),
              properties_json = ?, updated_at = ?
          WHERE id = ?
        `, [trimmedName, entityType, canonicalId, propsJson, now, existing.id]);
        return existing.id;
      }

      const newId = `ent_${randomUUID().slice(0, 10)}`;
      await db.run(`
        INSERT INTO ai_knowledge_entities (
          id, name, entity_type, canonical_id, properties_json, org_id, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [newId, trimmedName, entityType, canonicalId, propsJson, orgId, now, now]);

      return newId;
    } catch (err) {
      console.warn('[KNOWLEDGE GRAPH] Error upserting entity:', err.message);
      return null;
    }
  }

  /**
   * 2. Add Directed Semantic Relation between two Entities
   */
  static async addRelation(params = {}) {
    const {
      sourceEntityId,
      targetEntityId,
      relationType = RELATION_TYPES.ASSOCIATED_WITH,
      weight = 1.0,
      properties = {},
      orgId = 'org_default'
    } = params;

    if (!sourceEntityId || !targetEntityId) return null;

    const now = new Date().toISOString();
    const propsJson = typeof properties === 'string' ? properties : JSON.stringify(properties);

    try {
      const existing = await db.get(`
        SELECT id FROM ai_knowledge_relations
        WHERE source_entity_id = ? AND target_entity_id = ? AND relation_type = ? AND org_id = ?
      `, [sourceEntityId, targetEntityId, relationType, orgId]);

      if (existing) {
        await db.run(`
          UPDATE ai_knowledge_relations
          SET weight = ?, properties_json = ?
          WHERE id = ?
        `, [weight, propsJson, existing.id]);
        return existing.id;
      }

      const relId = `rel_${randomUUID().slice(0, 10)}`;
      await db.run(`
        INSERT INTO ai_knowledge_relations (
          id, source_entity_id, target_entity_id, relation_type, weight, properties_json, org_id, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [relId, sourceEntityId, targetEntityId, relationType, weight, propsJson, orgId, now]);

      return relId;
    } catch (err) {
      console.warn('[KNOWLEDGE GRAPH] Error adding relation:', err.message);
      return null;
    }
  }

  /**
   * 3. Find 1-Hop Direct Neighbors of an Entity
   */
  static async findDirectRelations(entityId, options = {}) {
    const {
      direction = 'OUT', // 'OUT' | 'IN' | 'BOTH'
      relationType = null,
      orgId = 'org_default'
    } = options;

    if (!entityId) return [];

    try {
      let sql = '';
      const params = [];

      if (direction === 'OUT') {
        sql = `
          SELECT r.id as relation_id, r.relation_type, r.weight, r.properties_json as rel_props,
                 e.id as target_id, e.name as target_name, e.entity_type as target_type, e.properties_json as target_props
          FROM ai_knowledge_relations r
          JOIN ai_knowledge_entities e ON r.target_entity_id = e.id
          WHERE r.source_entity_id = ? AND r.org_id = ?
        `;
        params.push(entityId, orgId);
      } else if (direction === 'IN') {
        sql = `
          SELECT r.id as relation_id, r.relation_type, r.weight, r.properties_json as rel_props,
                 e.id as source_id, e.name as source_name, e.entity_type as source_type, e.properties_json as source_props
          FROM ai_knowledge_relations r
          JOIN ai_knowledge_entities e ON r.source_entity_id = e.id
          WHERE r.target_entity_id = ? AND r.org_id = ?
        `;
        params.push(entityId, orgId);
      } else {
        // BOTH
        sql = `
          SELECT r.id as relation_id, r.relation_type, r.weight, 'OUT' as dir,
                 e.id as neighbor_id, e.name as neighbor_name, e.entity_type as neighbor_type
          FROM ai_knowledge_relations r
          JOIN ai_knowledge_entities e ON r.target_entity_id = e.id
          WHERE r.source_entity_id = ? AND r.org_id = ?
          UNION ALL
          SELECT r.id as relation_id, r.relation_type, r.weight, 'IN' as dir,
                 e.id as neighbor_id, e.name as neighbor_name, e.entity_type as neighbor_type
          FROM ai_knowledge_relations r
          JOIN ai_knowledge_entities e ON r.source_entity_id = e.id
          WHERE r.target_entity_id = ? AND r.org_id = ?
        `;
        params.push(entityId, orgId, entityId, orgId);
      }

      if (relationType) {
        sql += direction === 'BOTH'
          ? ` AND relation_type = ?`
          : ` AND r.relation_type = ?`;
        params.push(relationType);
      }

      const rows = await db.all(sql, params);
      return rows;
    } catch (err) {
      console.warn('[KNOWLEDGE GRAPH] findDirectRelations error:', err.message);
      return [];
    }
  }

  /**
   * 4. Multi-Hop Graph Traversal (Truy vết quan hệ bắc cầu 2-hop)
   * Ví dụ: Customer -> HAS_PURCHASED -> Product -> COMPATIBLE_WITH -> Component
   */
  static async findMultiHopPath(startEntityId, targetRelationType, orgId = 'org_default') {
    if (!startEntityId) return [];

    try {
      const sql = `
        SELECT 
          e1.name as start_node,
          r1.relation_type as hop1_relation,
          e2.name as intermediate_node,
          r2.relation_type as hop2_relation,
          e3.id as destination_id,
          e3.name as destination_name,
          e3.entity_type as destination_type,
          e3.properties_json as destination_props
        FROM ai_knowledge_relations r1
        JOIN ai_knowledge_entities e1 ON r1.source_entity_id = e1.id
        JOIN ai_knowledge_entities e2 ON r1.target_entity_id = e2.id
        JOIN ai_knowledge_relations r2 ON e2.id = r2.source_entity_id
        JOIN ai_knowledge_entities e3 ON r2.target_entity_id = e3.id
        WHERE e1.id = ? AND r2.relation_type = ? AND r1.org_id = ? AND r2.org_id = ?
      `;

      const rows = await db.all(sql, [startEntityId, targetRelationType, orgId, orgId]);
      return rows;
    } catch (err) {
      console.warn('[KNOWLEDGE GRAPH] findMultiHopPath error:', err.message);
      return [];
    }
  }

  /**
   * 5. Find Compatible Supplies / Accessories for a Product
   */
  static async findCompatibleItems(productQuery = '', orgId = 'org_default') {
    if (!productQuery) return [];

    try {
      const q = productQuery.toLowerCase().trim();
      const normQ = q.replace(/[\s\-_]+/g, '');

      // 1. Try exact or substring match
      let prod = await db.get(`
        SELECT id, name FROM ai_knowledge_entities
        WHERE entity_type = 'PRODUCT' AND LOWER(name) LIKE ? AND org_id = ?
        LIMIT 1
      `, [`%${q}%`, orgId]);

      // 2. If not found, search with normalized match or tokens
      if (!prod) {
        const prods = await db.all(`
          SELECT id, name FROM ai_knowledge_entities
          WHERE entity_type = 'PRODUCT' AND org_id = ?
        `, [orgId]);

        prod = prods.find(p => {
          const pNorm = p.name.toLowerCase().replace(/[\s\-_]+/g, '');
          if (pNorm.includes(normQ) || normQ.includes(pNorm)) return true;
          // check model tokens (e.g. l6210, 6210dw, t14)
          const modelTokens = q.split(/[\s\-_]+/).filter(t => /[0-9]/.test(t) && t.length >= 3);
          if (modelTokens.length > 0 && modelTokens.some(mt => pNorm.includes(mt.toLowerCase()))) return true;
          // check if key words match
          const tokens = q.split(/[\s\-_]+/).filter(t => t.length >= 3);
          return tokens.length > 0 && tokens.every(tok => p.name.toLowerCase().includes(tok));
        });
      }

      if (!prod) return [];

      const relations = await this.findDirectRelations(prod.id, {
        direction: 'OUT',
        relationType: RELATION_TYPES.COMPATIBLE_WITH,
        orgId
      });

      return relations.map(r => ({
        productName: prod.name,
        compatibleItem: r.target_name,
        itemType: r.target_type,
        relationType: r.relation_type
      }));
    } catch (err) {
      console.warn('[KNOWLEDGE GRAPH] findCompatibleItems error:', err.message);
      return [];
    }
  }

  /**
   * 6. Auto-Sync Catalog, Knowledge Docs & Customer Purchases into Graph
   */
  static async syncCatalogToGraph(orgId = 'org_default') {
    try {
      const KNOWN_BRANDS = ['XINDA', 'XIUDUN', 'MODUL', 'OUDIS', 'BALION', 'MANIC', 'SILICON', 'BROTHER', 'CANON', 'EPSON', 'HP', 'LENOVO', 'DELL', 'ASUS', 'ACER', 'MACBOOK', 'LG', 'NANOMAX', 'JBL', 'TRÍ AI'];
      const products = await db.all('SELECT id, name, field, group_name, price, sku FROM products WHERE is_active = 1');

      const cashCounterServiceId = await this.upsertEntity({
        name: 'Dịch vụ Bảo trì & Kiểm định Cảm biến Tiền giả 24/7 (Anh Trí - 0982441446)',
        entityType: ENTITY_TYPES.SERVICE,
        canonicalId: 'srv_cash_counter_maintenance',
        properties: { hotline: '0982441446', warrantyMonths: 24 },
        orgId
      });
      const printerServiceId = await this.upsertEntity({
        name: 'Dịch vụ Bảo trì, Nạp mực & Thay Drum tận nơi 24/7',
        entityType: ENTITY_TYPES.SERVICE,
        canonicalId: 'srv_printer_maintenance',
        properties: { hotline: '0982441446', slaHours: 4 },
        orgId
      });

      let productsSynced = 0;
      const categoryEntMap = new Map();
      const brandEntMap = new Map();

      for (const p of products) {
        if (!p.name) continue;
        const prodEntId = await this.upsertEntity({
          name: p.name,
          entityType: ENTITY_TYPES.PRODUCT,
          canonicalId: p.id,
          properties: { price: p.price, sku: p.sku, field: p.field, group: p.group_name },
          orgId
        });
        if (!prodEntId) continue;
        productsSynced++;

        // Link Category Entity
        const catName = (p.field || p.group_name || '').trim();
        if (catName) {
          let catEntId = categoryEntMap.get(catName.toLowerCase());
          if (!catEntId) {
            catEntId = await this.upsertEntity({ name: catName, entityType: ENTITY_TYPES.CATEGORY, orgId });
            if (catEntId) categoryEntMap.set(catName.toLowerCase(), catEntId);
          }
          if (catEntId) {
            await this.addRelation({ sourceEntityId: prodEntId, targetEntityId: catEntId, relationType: RELATION_TYPES.BELONGS_TO, orgId });
          }
        }

        // Link Brand Entity
        const upperName = p.name.toUpperCase();
        const detectedBrand = KNOWN_BRANDS.find(b => upperName.includes(b));
        if (detectedBrand) {
          const bKey = detectedBrand.toUpperCase();
          let brandEntId = brandEntMap.get(bKey);
          if (!brandEntId) {
            brandEntId = await this.upsertEntity({ name: bKey, entityType: ENTITY_TYPES.BRAND, orgId });
            if (brandEntId) brandEntMap.set(bKey, brandEntId);
          }
          if (brandEntId) {
            await this.addRelation({ sourceEntityId: prodEntId, targetEntityId: brandEntId, relationType: RELATION_TYPES.BELONGS_TO, orgId });
          }
        }

        // Link Hardware Services & Compatibility Edges
        const normName = p.name.toLowerCase().replace(/[\s\-_]+/g, '');
        const normField = (p.field || '').toLowerCase();
        if (normField.includes('tiền') || normName.includes('demtien') || normName.includes('xinda') || normName.includes('xiudun') || normName.includes('modul') || normName.includes('oudis')) {
          if (cashCounterServiceId) {
            await this.addRelation({ sourceEntityId: prodEntId, targetEntityId: cashCounterServiceId, relationType: RELATION_TYPES.REQUIRES_SERVICE, orgId });
          }
        }
        if (normField.includes('máy in') || normField.includes('may in') || normName.includes('brother') || normName.includes('canon') || normName.includes('epson')) {
          if (printerServiceId) {
            await this.addRelation({ sourceEntityId: prodEntId, targetEntityId: printerServiceId, relationType: RELATION_TYPES.REQUIRES_SERVICE, orgId });
          }
        }

        if (normName.includes('brother') && (normName.includes('l6210') || normName.includes('6210'))) {
          const tonerId = await this.upsertEntity({
            name: 'Hộp mực Brother TN-3608 (In được 3.000 trang)',
            entityType: ENTITY_TYPES.COMPONENT,
            canonicalId: 'comp_tn3608',
            properties: { type: 'Toner Cartridge', standardYield: 3000 },
            orgId
          });
          const drumId = await this.upsertEntity({
            name: 'Cụm trống từ Brother DR-3608 (Độ bền 45.000 trang)',
            entityType: ENTITY_TYPES.COMPONENT,
            canonicalId: 'comp_dr3608',
            properties: { type: 'Drum Unit', standardYield: 45000 },
            orgId
          });
          if (tonerId) await this.addRelation({ sourceEntityId: prodEntId, targetEntityId: tonerId, relationType: RELATION_TYPES.COMPATIBLE_WITH, orgId });
          if (drumId) await this.addRelation({ sourceEntityId: prodEntId, targetEntityId: drumId, relationType: RELATION_TYPES.COMPATIBLE_WITH, orgId });
        }

        if (normName.includes('thinkpad') && normName.includes('t14')) {
          const chargerId = await this.upsertEntity({
            name: 'Bộ sạc Lenovo 65W USB-C GaN Chính hãng',
            entityType: ENTITY_TYPES.COMPONENT,
            canonicalId: 'comp_lenovo_65w',
            properties: { type: 'Power Adapter', outputWattage: 65 },
            orgId
          });
          const dockId = await this.upsertEntity({
            name: 'Lenovo ThinkPad Universal Thunderbolt 4 Dock',
            entityType: ENTITY_TYPES.COMPONENT,
            canonicalId: 'comp_thinkpad_dock',
            properties: { type: 'Docking Station', ports: 'Thunderbolt 4, HDMI 2.1, DisplayPort' },
            orgId
          });
          if (chargerId) await this.addRelation({ sourceEntityId: prodEntId, targetEntityId: chargerId, relationType: RELATION_TYPES.COMPATIBLE_WITH, orgId });
          if (dockId) await this.addRelation({ sourceEntityId: prodEntId, targetEntityId: dockId, relationType: RELATION_TYPES.COMPATIBLE_WITH, orgId });
        }
      }

      // Sync Approved Knowledge Documents into Policy/Knowledge Nodes
      let docsSynced = 0;
      try {
        const docs = await db.all("SELECT id, title, file_type, product_scope, scope FROM knowledge_documents WHERE approval_status = 'APPROVED'");
        for (const d of docs) {
          if (!d.title) continue;
          const docEntId = await this.upsertEntity({
            name: d.title,
            entityType: ENTITY_TYPES.POLICY,
            canonicalId: d.id,
            properties: { fileType: d.file_type, productScope: d.product_scope, scope: d.scope },
            orgId
          });
          if (docEntId) {
            docsSynced++;
            const upperTitle = d.title.toUpperCase();
            for (const [bKey, brandEntId] of brandEntMap.entries()) {
              if (upperTitle.includes(bKey)) {
                await this.addRelation({ sourceEntityId: brandEntId, targetEntityId: docEntId, relationType: RELATION_TYPES.REGULATED_BY, orgId });
              }
            }
            for (const [catKey, catEntId] of categoryEntMap.entries()) {
              if (d.title.toLowerCase().includes(catKey) || (d.product_scope && d.product_scope.toLowerCase() === catKey)) {
                await this.addRelation({ sourceEntityId: catEntId, targetEntityId: docEntId, relationType: RELATION_TYPES.ASSOCIATED_WITH, orgId });
              }
            }
          }
        }
      } catch (docErr) {
        console.warn('[KNOWLEDGE GRAPH] Docs sync note:', docErr.message);
      }

      // Sync Leads to Customer Relations
      const leads = await db.all('SELECT id, customer_name, phone, product_id, product_name, lead_status FROM leads LIMIT 100');
      for (const l of leads) {
        if (l.customer_name && l.product_name) {
          const custEntId = await this.upsertEntity({
            name: l.customer_name,
            entityType: ENTITY_TYPES.CUSTOMER,
            canonicalId: l.id,
            properties: { phone: l.phone, status: l.lead_status },
            orgId
          });
          const prodEntId = await this.upsertEntity({
            name: l.product_name,
            entityType: ENTITY_TYPES.PRODUCT,
            canonicalId: l.product_id,
            orgId
          });
          if (custEntId && prodEntId) {
            const relType = ['Đã hoàn thành', 'Khách đồng ý', 'Đã mua'].includes(l.lead_status)
              ? RELATION_TYPES.HAS_PURCHASED
              : RELATION_TYPES.ASSOCIATED_WITH;
            await this.addRelation({ sourceEntityId: custEntId, targetEntityId: prodEntId, relationType: relType, orgId });
          }
        }
      }

      const entCountRow = await db.get('SELECT COUNT(*) as c FROM ai_knowledge_entities WHERE org_id = ?', [orgId]);
      const relCountRow = await db.get('SELECT COUNT(*) as c FROM ai_knowledge_relations WHERE org_id = ?', [orgId]);

      return {
        success: true,
        message: 'Knowledge Graph synchronized with Catalog, Knowledge Docs, Services, and CRM',
        productsSynced,
        docsSynced,
        entitiesCount: entCountRow?.c || 0,
        relationsCount: relCountRow?.c || 0
      };
    } catch (err) {
      console.warn('[KNOWLEDGE GRAPH] syncCatalogToGraph warning:', err.message);
      return { success: false, error: err.message };
    }
  }

  /**
   * 7. Graph-Augmented Context Generation for Prompts (Exact + Model/Brand Token Matching)
   */
  static async getAugmentedContext(text = '', orgId = 'org_default') {
    const raw = (text || '').toLowerCase().trim();
    if (!raw || raw.length < 3) return '';

    const normRaw = raw.replace(/[\s\-_]+/g, '');
    const modelTokens = raw.split(/[\s\-_,.;!?]+/).filter(t => /[0-9]/.test(t) && t.length >= 2);

    try {
      const entities = await db.all(`
        SELECT id, name, entity_type, properties_json FROM ai_knowledge_entities
        WHERE org_id = ?
      `, [orgId]);

      const scored = [];
      for (const e of entities) {
        const lowerName = e.name.toLowerCase();
        const normName = lowerName.replace(/[\s\-_]+/g, '');
        let score = 0;

        if (raw.includes(lowerName)) score += 10;
        if (e.entity_type === 'BRAND' && raw.includes(lowerName) && lowerName.length >= 2) score += 8;
        if (e.entity_type === 'CATEGORY' && raw.includes(lowerName) && lowerName.length >= 4) score += 6;
        if (modelTokens.length > 0 && modelTokens.some(mt => normName.includes(mt))) score += 7;
        if (normName.length >= 5 && normRaw.includes(normName)) score += 9;

        if (score > 0) {
          scored.push({ entity: e, score });
        }
      }

      if (scored.length === 0) return '';
      scored.sort((a, b) => b.score - a.score);

      const lines = [];
      for (const item of scored.slice(0, 4)) {
        const m = item.entity;
        lines.push(`- **Thực thể:** ${m.name} (${m.entity_type})`);
        const rels = await this.findDirectRelations(m.id, { direction: 'BOTH', orgId });
        rels.slice(0, 5).forEach(r => {
          const neighborName = r.target_name || r.source_name || r.neighbor_name;
          const neighborType = r.target_type || r.source_type || r.neighbor_type;
          const arrow = r.dir === 'IN' ? '<-' : '->';
          lines.push(`  + [${r.relation_type}] ${arrow} ${neighborName} (${neighborType})`);
        });
      }

      return lines.length > 0 ? `\n[Mạng lưới Đồ thị Tri thức (Knowledge Graph)]:\n${lines.join('\n')}\n` : '';
    } catch {
      return '';
    }
  }

  /**
   * 8. Causal Business Reasoning Chain (Ngành nghề / Rủi ro vận hành -> Model thực tế SQLite -> Vật tư tương thích KG -> Bảo vệ TCO/Biên lợi nhuận)
   */
  static async getCausalSolutionChain(query = '', orgId = 'org_default') {
    const raw = String(query || '').toLowerCase().trim();
    if (!raw || raw.length < 3) return { hasChain: false };

    const domains = [
      {
        id: 'BANK_CASH',
        regex: /(ngân hàng|tiệm vàng|thu ngân|đếm tiền|tiền giả|polymer|siêu giả|kiểm đếm)/i,
        needLabel: 'Kiểm đếm tiền tệ chính xác & chống tiền siêu giả',
        operationalRisk: 'Rủi ro lọt tiền siêu giả OVI/IR, sai lệch kiểm quỹ cuối ngày và kẹt tiền cũ/ẩm.',
        productKeywords: ['đếm tiền', 'xinda', 'modul', 'xiudun', 'glory', 'henry', 'oudis'],
        tcoAdvice: 'Ưu tiên model có đa cảm biến UV/IR/MG/CIS, bảo trì định kỳ mắt đọc để bảo vệ độ chính xác lâu dài thay vì chọn máy rẻ thiếu mắt soi.'
      },
      {
        id: 'OFFICE_PRINT',
        regex: /(văn phòng|in ấn|máy in|photocopy|kẹt giấy|tốn mực|tài liệu|hợp đồng|hủy giấy)/i,
        needLabel: 'In ấn & xử lý tài liệu văn phòng ổn định, tối ưu chi phí mực (OpEx)',
        operationalRisk: 'Rủi ro kẹt giấy giờ cao điểm, hộp mực chính hãng đắt đỏ làm TCO 3 năm vượt xa tiền mua máy ban đầu.',
        productKeywords: ['máy in', 'brother', 'canon', 'hp', 'epson', 'hủy', 'scan'],
        tcoAdvice: 'Tính TCO 12-36 tháng (giá máy + mực/drum thay thế) và giữ biên lợi nhuận >= 15% bằng gói bảo dưỡng định kỳ.'
      },
      {
        id: 'RETAIL_POS',
        regex: /(siêu thị|tạp hóa|cửa hàng|quán|bán hàng|mã vạch|hóa đơn|pos|laptop|máy tính|văn phòng phẩm)/i,
        needLabel: 'Vận hành bán hàng / làm việc liên tục, tránh nghẽn điểm thu ngân',
        operationalRisk: 'Rủi ro treo máy giờ cao điểm, chậm quét mã vạch hoặc mất chứng từ thanh toán.',
        productKeywords: ['laptop', 'lenovo', 'dell', 'asus', 'máy in hóa đơn', 'mã vạch', 'pos', 'xprinter'],
        tcoAdvice: 'Kết hợp thiết bị chính bền bỉ với vật tư giấy/tem chuẩn để giảm thời gian chết vận hành.'
      }
    ];

    const matchedDomain = domains.find((d) => d.regex.test(raw)) || null;
    if (!matchedDomain) return { hasChain: false };

    try {
      const activeProducts = await db.all(
        'SELECT id, name, field, price, cost_price, stock, sku FROM products WHERE is_active = 1 LIMIT 80'
      ).catch(() => []);

      const candidateProducts = (activeProducts || [])
        .map((p) => {
          const hay = `${p.name || ''} ${p.field || ''}`.toLowerCase();
          let score = 0;
          for (const kw of matchedDomain.productKeywords) {
            if (hay.includes(kw)) score += 3;
            if (raw.includes(kw) && hay.includes(kw)) score += 5;
          }
          if (Number(p.stock || 0) > 0) score += 1;
          return { ...p, _score: score };
        })
        .filter((p) => p._score >= 3)
        .sort((a, b) => b._score - a._score)
        .slice(0, 3);

      const compatibleConsumables = [];
      if (candidateProducts[0]?.name && typeof this.findCompatibleItems === 'function') {
        const compat = await this.findCompatibleItems(candidateProducts[0].name, orgId).catch(() => []);
        if (Array.isArray(compat)) {
          compatibleConsumables.push(...compat.slice(0, 3).map((c) => c.name || c.target_name).filter(Boolean));
        }
      }

      const prodLines = candidateProducts.map(
        (p) => `${p.name} (${Number(p.price || 0).toLocaleString('vi-VN')} đ${Number(p.stock || 0) > 0 ? `, tồn ${p.stock}` : ''})`
      );

      const summaryMarkdown = [
        `[Chuỗi Suy Luận Nhân Quả (Causal Graph)]:`,
        `- Nhu cầu cốt lõi: ${matchedDomain.needLabel}`,
        `- Rủi ro vận hành cần chặn: ${matchedDomain.operationalRisk}`,
        prodLines.length > 0 ? `- Model phù hợp thực tế trong kho: ${prodLines.join(' ; ')}` : '- Model phù hợp: Đang đối chiếu kho hiện hành',
        compatibleConsumables.length > 0 ? `- Vật tư / thiết bị tương thích liên kết: ${compatibleConsumables.join(', ')}` : null,
        `- Nguyên tắc TCO & biên lợi nhuận: ${matchedDomain.tcoAdvice}`
      ].filter(Boolean).join('\n');

      return {
        hasChain: true,
        domainId: matchedDomain.id,
        customerNeed: matchedDomain.needLabel,
        operationalRisk: matchedDomain.operationalRisk,
        recommendedProducts: candidateProducts.map((p) => ({ id: p.id, name: p.name, price: p.price, stock: p.stock })),
        compatibleConsumables,
        profitProtectionNote: matchedDomain.tcoAdvice,
        summaryMarkdown
      };
    } catch {
      return { hasChain: false };
    }
  }
}

export default KnowledgeGraphEngine;
