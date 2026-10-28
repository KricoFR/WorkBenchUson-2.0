import javax.swing.*;

public class VentanaBasica {
    public static void main(String[] args) {
        // Crear el marco principal
        JFrame frame = new JFrame("Mi Primera Ventana");

        // Definir tamaño de la ventana (ancho y alto en píxeles)
        frame.setSize(400, 300);

        // Indicar qué hacer cuando se cierre la ventana
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);

        // Hacer visible la ventana
        frame.setVisible(true);
    }
}
