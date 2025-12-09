import javax.swing.*;

public class MemoryJar {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Magic Memory Jar 💖");
        frame.setSize(400, 300);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setVisible(true);
        JTextArea memoryText = new JTextArea(5, 30); // space to write
frame.add(memoryText); // put it in the window
JButton addButton = new JButton("Add Memory");
JButton showButton = new JButton("Show Memory");
JPanel panel = new JPanel();
panel.add(addButton);
panel.add(showButton);
frame.add(panel, "South"); // put buttons at the bottom
ArrayList<String> memories = new ArrayList<>();
addButton.addActionListener(e -> {
    String memory = memoryText.getText();
    if(!memory.isEmpty()){
        memories.add(memory);
        memoryText.setText("");
        JOptionPane.showMessageDialog(frame, "Memory saved! 🌸");
    }
});
showButton.addActionListener(e -> {
    if(memories.isEmpty()){
        JOptionPane.showMessageDialog(frame, "No memories yet!");
        return;
    }
    Random rand = new Random();
    String randomMemory = memories.get(rand.nextInt(memories.size()));
    JOptionPane.showMessageDialog(frame, randomMemory, "Happy Memory 🌼", JOptionPane.INFORMATION_MESSAGE);
});
import javax.swing.Timer;

Timer timer = new Timer(60000, e -> {
    if(!memories.isEmpty()){
        Random rand = new Random();
        String randomMemory = memories.get(rand.nextInt(memories.size()));
        JOptionPane.showMessageDialog(frame, randomMemory, "Memory Reminder 🌸", JOptionPane.INFORMATION_MESSAGE);
    }
});
timer.start();
frame.getContentPane().setBackground(new Color(255, 182, 193)); // light pink
memoryText.setFont(new Font("Comic Sans MS", Font.PLAIN, 16));
// Save
try(ObjectOutputStream out = new ObjectOutputStream(new FileOutputStream("memories.dat"))){
    out.writeObject(memories);
}catch(Exception e){}

// Load
try(ObjectInputStream in = new ObjectInputStream(new FileInputStream("memories.dat"))){
    memories = (ArrayList<String>) in.readObject();
}catch(Exception e){}

    }
}
