package edu.cscc;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class ViewController {

    // Map root to Home.html
    @GetMapping({"/", "/home", "/index.html"})
    public String home() {
        return "redirect:/Home.html";
    }

    // Map /menu to Menu.html
    @GetMapping({"/menu", "/menu.html"})
    public String menu() {
        return "redirect:/Menu.html";
    }

}
