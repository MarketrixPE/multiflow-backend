import CampaignShipping from "../../models/CampaignShipping";
import Campaign from "../../models/Campaign";
import ContactTag from "../../models/ContactTag";
import Contact from "../../models/Contact";
import { Op } from "sequelize";

interface CampaignStats {
  totalMessages: number;
  deliveredMessages: number;
  pendingMessages: number;
  failedMessages: number;
  uniqueNumbers: number;
  deliveryRate: number;
  confirmationRequested: number;
  confirmed: number;
}

const CampaignStatsService = async (campaignId: string | number): Promise<CampaignStats> => {
  try {
    // Buscar informações da campanha para determinar se é por TAG ou lista
    const campaign = await Campaign.findByPk(campaignId, {
      attributes: ["id", "tagListId", "contactListId", "companyId"]
    });

    if (!campaign) {
      throw new Error("Campanha não encontrada");
    }

    let totalContacts = 0;
    let uniqueNumbers = 0;

    // Se é campanha por TAG, contar contatos da tag
    if (campaign.tagListId && !campaign.contactListId) {
      console.log(`[CAMPAIGN-STATS] Campanha ${campaignId} é por TAG (tagListId: ${campaign.tagListId})`);
      
      // Contar contatos únicos da tag
      const contactTags = await ContactTag.findAll({
        where: { tagId: campaign.tagListId },
        attributes: ["contactId"],
        include: [
          {
            model: Contact,
            as: "contact",
            where: {
              companyId: campaign.companyId,
              active: true
            },
            attributes: ["id", "number"]
          }
        ],
        group: ["ContactTag.contactId", "contact.id", "contact.number"]
      });

      totalContacts = contactTags.length;
      uniqueNumbers = totalContacts;
      
      console.log(`[CAMPAIGN-STATS] Total de contatos na tag: ${totalContacts}`);
    } else {
      // Para campanhas por lista, usar a lógica original
      console.log(`[CAMPAIGN-STATS] Campanha ${campaignId} é por lista de contatos`);
      
      const uniqueNumbersResult = await CampaignShipping.findAll({
        where: { campaignId },
        attributes: ['number'],
        group: ['number'],
        raw: true
      });
      uniqueNumbers = uniqueNumbersResult.length;
      totalContacts = uniqueNumbers;
    }

    // Buscar estatísticas de envio (sempre baseadas em CampaignShipping)
    const deliveredMessages = await CampaignShipping.count({
      where: {
        campaignId,
        deliveredAt: { [Op.ne]: null }
      }
    });

    const pendingMessages = await CampaignShipping.count({
      where: {
        campaignId,
        deliveredAt: null
      }
    });

    // Para campanhas por TAG, calcular mensagens pendentes baseado na diferença
    let totalMessages = deliveredMessages + pendingMessages;
    
    if (campaign.tagListId && !campaign.contactListId) {
      // Para campanhas por TAG, o total deve ser o número de contatos da tag
      // Se ainda não foram criados registros para todos os contatos, considerar como pendentes
      const totalPendingFromTag = Math.max(0, totalContacts - totalMessages);
      totalMessages = totalContacts;
      
      console.log(`[CAMPAIGN-STATS] Campanha por TAG - Total contatos: ${totalContacts}, Enviados: ${deliveredMessages}, Pendentes na fila: ${pendingMessages}, Pendentes da tag: ${totalPendingFromTag}`);
    }

    // Buscar confirmações
    const confirmationRequested = await CampaignShipping.count({
      where: {
        campaignId,
        confirmationRequestedAt: { [Op.ne]: null }
      }
    });

    const confirmed = await CampaignShipping.count({
      where: {
        campaignId,
        confirmedAt: { [Op.ne]: null }
      }
    });

    // Calcular taxa de entrega
    const deliveryRate = totalMessages > 0 ? (deliveredMessages / totalMessages) * 100 : 0;

    // Por enquanto, falhas = pendentes (pode ser refinado depois)
    const failedMessages = pendingMessages;

    console.log(`[CAMPAIGN-STATS] Estatísticas finais - Total: ${totalMessages}, Entregues: ${deliveredMessages}, Pendentes: ${pendingMessages}, Taxa: ${deliveryRate.toFixed(2)}%`);

    return {
      totalMessages,
      deliveredMessages,
      pendingMessages,
      failedMessages,
      uniqueNumbers,
      deliveryRate: Math.round(deliveryRate * 100) / 100, // Arredondar para 2 casas decimais
      confirmationRequested,
      confirmed
    };
  } catch (error) {
    console.error("Erro ao calcular estatísticas da campanha:", error);
    throw new Error("Erro interno do servidor");
  }
};

export default CampaignStatsService;
