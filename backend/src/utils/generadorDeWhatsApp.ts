export const generarEnlaceDeWhatsApp = (
    telefonoWhatsapp: string,
    nombreDelCliente: string,
    idDelPedido: string,
    motivoDeLaIncidencia: string,
    detallesAdicionales: string
): string => {
    const idCorto = idDelPedido.slice(-5).toUpperCase();
    const mensajeBase = `Hola ${nombreDelCliente}, te contactamos de la cafeteria CAFU respecto a tu pedido #${idCorto}.`;
    const mensajeDelMotivo = `Motivo: ${motivoDeLaIncidencia}.`;
    
    const textoCompleto = detallesAdicionales 
        ? `${mensajeBase} ${mensajeDelMotivo} ${detallesAdicionales}` 
        : `${mensajeBase} ${mensajeDelMotivo}`;
    
    const mensajeCodificado = encodeURIComponent(textoCompleto);
    
    return `https://api.whatsapp.com/send?phone=${telefonoWhatsapp}&text=${mensajeCodificado}`;
};